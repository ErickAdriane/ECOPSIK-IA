from __future__ import annotations

import json
from dataclasses import dataclass
from pathlib import Path

from app.schemas.devwell import (
    ArchitectureHeatmapNode,
    ChronicUrgencyDetection,
    DevWellAnalyzeRequest,
    DevWellAnalyzeResponse,
    DevWellCapabilitiesResponse,
    DevWellCapabilitiesUpdateRequest,
    DevWellIndex,
    SprintSimulation,
)


@dataclass(frozen=True)
class _IndexSpec:
    name: str
    low: int
    medium: int
    high: int


class DevWellService:
    _default_capabilities_version = "2026-03-16"

    def __init__(self) -> None:
        base_dir = Path(__file__).resolve().parents[2]
        self._data_dir = base_dir / "data"
        self._cap_path = self._data_dir / "devwell_capabilities.json"
        self._data_dir.mkdir(parents=True, exist_ok=True)
        self._cap_cache = self._load_capabilities()

    def capabilities(self) -> DevWellCapabilitiesResponse:
        cap = self._cap_cache
        return DevWellCapabilitiesResponse(
            capabilities_version=str(cap.get("capabilities_version") or self._default_capabilities_version),
            definition=str(cap.get("definition") or ""),
            principles=list(cap.get("principles") or []),
            metrics=dict(cap.get("metrics") or {}),
            outputs=dict(cap.get("outputs") or {}),
        )

    def set_capabilities(self, payload: DevWellCapabilitiesUpdateRequest) -> DevWellCapabilitiesResponse:
        data = {
            "capabilities_version": payload.capabilities_version,
            "definition": payload.definition,
            "principles": payload.principles,
            "metrics": payload.metrics,
            "outputs": payload.outputs,
        }
        tmp = self._cap_path.with_suffix(".tmp")
        tmp.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
        tmp.replace(self._cap_path)
        self._cap_cache = data
        return self.capabilities()

    def analyze(self, payload: DevWellAnalyzeRequest) -> DevWellAnalyzeResponse:
        ift = self._compute_ift(payload)
        isc = self._compute_isc(payload)
        iaa = self._compute_iaa(payload)

        dte_score = round(0.4 * ift.score + 0.35 * isc.score + 0.25 * iaa.score)
        dte_level = self._level_from_score(dte_score)
        dte_signals = sorted(set(ift.signals + isc.signals + iaa.signals))
        dte = DevWellIndex(score=dte_score, level=dte_level, signals=dte_signals)

        alerts: list[str] = []
        recommendations: list[str] = []

        if dte.level in {"medium", "high"}:
            alerts.append("Risco de sobrecarga técnico-emocional elevado no período analisado")

        if ift.level in {"medium", "high"}:
            recommendations.extend(
                [
                    "Reduzir retrabalho: definir critérios de pronto e políticas de reabertura",
                    "Estabelecer padrões de review para diminuir discussões repetitivas",
                ]
            )

        if isc.level in {"medium", "high"}:
            recommendations.extend(
                [
                    "Limitar WIP e reduzir troca de contexto na sprint",
                    "Reservar capacidade explícita para interrupções/hotfixes",
                ]
            )

        if iaa.level in {"medium", "high"}:
            recommendations.extend(
                [
                    "Planejar refatoração dirigida por hotspots (alto churn/retrabalho)",
                    "Criar backlog técnico com priorização por impacto sistêmico",
                ]
            )

        if payload.hotfix_count >= 3:
            alerts.append("Padrão de urgência crônica detectado (muitos hotfixes)")
            recommendations.append("Considerar sprint de estabilização (reduzir entrega e focar em qualidade)")

        if payload.hotspots:
            worst = sorted(
                payload.hotspots,
                key=lambda h: (h.rework + h.bugfixes + h.churn),
                reverse=True,
            )[:3]
            if worst:
                names = ", ".join(h.module for h in worst)
                alerts.append(f"Hotspots com maior atrito: {names}")

        recommendations = self._dedupe_keep_order(recommendations)

        architecture_heatmap = self._build_architecture_heatmap(payload)
        sprint_simulation = self._simulate_sprint(payload=payload, dte=dte, ift=ift, isc=isc, iaa=iaa)
        chronic_urgency = self._detect_chronic_urgency(payload=payload, dte=dte, ift=ift, isc=isc)

        return DevWellAnalyzeResponse(
            dte=dte,
            ift=ift,
            isc=isc,
            iaa=iaa,

            architecture_heatmap=architecture_heatmap,
            sprint_simulation=sprint_simulation,
            chronic_urgency=chronic_urgency,

            alerts=alerts,
            recommendations=recommendations,
            disclaimer=(
                "DevWell fornece uma análise heurística baseada em métricas agregadas do processo e do código. "
                "Não é diagnóstico de saúde e deve ser usado para orientar decisões técnicas e de gestão do trabalho."
            ),
            capabilities_version=self.capabilities().capabilities_version,
        )

    def _load_capabilities(self) -> dict:
        if not self._cap_path.exists():
            return {
                "capabilities_version": self._default_capabilities_version,
                "definition": (
                    "Dívida Técnica Emocional (DTE) é o acúmulo de estresse cognitivo e frustração causado por decisões "
                    "técnicas mal resolvidas ou pressão contínua sobre o time."
                ),
                "principles": [
                    "Foco em padrões de time e módulos, não em indivíduos",
                    "Evitar inferência de saúde mental individual",
                    "Minimizar coleta: usar métricas agregadas",
                ],
                "metrics": {},
                "outputs": {},
            }

        raw = self._cap_path.read_text(encoding="utf-8").strip()
        if not raw:
            return {"capabilities_version": self._default_capabilities_version, "definition": "", "principles": [], "metrics": {}, "outputs": {}}
        try:
            data = json.loads(raw)
            return data if isinstance(data, dict) else {}
        except Exception:
            return {"capabilities_version": self._default_capabilities_version, "definition": "", "principles": [], "metrics": {}, "outputs": {}}

    def _build_architecture_heatmap(self, payload: DevWellAnalyzeRequest) -> list[ArchitectureHeatmapNode]:
        if not payload.hotspots:
            return []

        nodes: list[ArchitectureHeatmapNode] = []
        for h in payload.hotspots:
            raw = (h.churn * 1) + (h.bugfixes * 12) + (h.rework * 10)
            score = max(0, min(100, int(raw)))
            nodes.append(
                ArchitectureHeatmapNode(
                    module=h.module,
                    score=score,
                    level=self._level_from_score(score),
                )
            )

        nodes.sort(key=lambda n: n.score, reverse=True)
        return nodes

    def _simulate_sprint(
        self,
        *,
        payload: DevWellAnalyzeRequest,
        dte: DevWellIndex,
        ift: DevWellIndex,
        isc: DevWellIndex,
        iaa: DevWellIndex,
    ) -> SprintSimulation:
        base = int(round(0.5 * dte.score + 0.25 * isc.score + 0.15 * ift.score + 0.10 * iaa.score))
        base = max(0, min(100, base))

        suggestions: list[str] = []
        if base >= 70:
            summary = "Alta chance de sobrecarga se a sprint mantiver o mesmo padrão"
            suggestions.extend(
                [
                    "Reduzir escopo ou aumentar buffer de interrupções",
                    "Inserir tarefas de estabilização/refatoração em hotspots",
                    "Limitar WIP e reduzir troca de contexto",
                ]
            )
        elif base >= 35:
            summary = "Risco moderado de sobrecarga — ajuste fino recomendado"
            suggestions.extend(
                [
                    "Revisar capacidade para hotfixes e suporte",
                    "Evitar múltiplas frentes simultâneas",
                ]
            )
        else:
            summary = "Baixo risco de sobrecarga — manter boas práticas e monitorar tendência"
            suggestions.extend(["Manter rotinas de review e estabilização contínua"])

        if payload.hotfix_count >= 3:
            suggestions.append("Criar política de triagem de incidentes para reduzir urgências recorrentes")

        return SprintSimulation(overload_risk_percent=base, summary=summary, suggestions=self._dedupe_keep_order(suggestions))

    def _detect_chronic_urgency(
        self,
        *,
        payload: DevWellAnalyzeRequest,
        dte: DevWellIndex,
        ift: DevWellIndex,
        isc: DevWellIndex,
    ) -> ChronicUrgencyDetection:
        signals: list[str] = []
        if payload.hotfix_count >= 3:
            signals.append("muitos hotfixes")
        if payload.context_switches >= 5:
            signals.append("trocas de contexto frequentes")
        if payload.reopened_issues >= 3:
            signals.append("reaberturas recorrentes")
        if dte.level == "high" and isc.level in {"medium", "high"}:
            signals.append("pressão contínua")

        detected = len(signals) >= 2
        if detected:
            summary = "Padrão compatível com cultura de urgência crônica (interrupções recorrentes e instabilidade)"
        else:
            summary = "Sem evidência forte de urgência crônica com os sinais fornecidos"

        return ChronicUrgencyDetection(detected=detected, signals=signals, summary=summary)

    def _compute_ift(self, payload: DevWellAnalyzeRequest) -> DevWellIndex:
        signals: list[str] = []
        score = 0

        if payload.reopened_issues:
            signals.append("reaberturas")
            score += min(40, payload.reopened_issues * 10)

        if payload.repeated_refactors:
            signals.append("refatorações repetidas")
            score += min(35, payload.repeated_refactors * 8)

        if payload.pr_comment_count:
            signals.append("comentários extensos em PRs")
            score += min(25, payload.pr_comment_count * 2)

        score = min(100, score)
        return DevWellIndex(score=score, level=self._level_from_score(score), signals=signals)

    def _compute_isc(self, payload: DevWellAnalyzeRequest) -> DevWellIndex:
        signals: list[str] = []
        score = 0

        if payload.avg_tasks_in_progress:
            signals.append("tarefas simultâneas")
            score += min(40, payload.avg_tasks_in_progress * 8)

        if payload.context_switches:
            signals.append("troca de contexto")
            score += min(30, payload.context_switches * 5)

        if payload.hotfix_count:
            signals.append("hotfixes")
            score += min(30, payload.hotfix_count * 10)

        score = min(100, score)
        return DevWellIndex(score=score, level=self._level_from_score(score), signals=signals)

    def _compute_iaa(self, payload: DevWellAnalyzeRequest) -> DevWellIndex:
        signals: list[str] = []
        score = 0

        total_churn = sum(h.churn for h in payload.hotspots)
        total_bugfixes = sum(h.bugfixes for h in payload.hotspots)
        total_rework = sum(h.rework for h in payload.hotspots)

        if total_churn:
            signals.append("churn")
            score += min(35, total_churn)

        if total_bugfixes:
            signals.append("bugfixes")
            score += min(35, total_bugfixes * 7)

        if total_rework:
            signals.append("retrabalho")
            score += min(30, total_rework * 8)

        score = min(100, score)
        return DevWellIndex(score=score, level=self._level_from_score(score), signals=signals)

    def _level_from_score(self, score: int) -> str:
        if score >= 70:
            return "high"
        if score >= 35:
            return "medium"
        return "low"

    def _dedupe_keep_order(self, items: list[str]) -> list[str]:
        seen: set[str] = set()
        out: list[str] = []
        for it in items:
            if it in seen:
                continue
            seen.add(it)
            out.append(it)
        return out
