from __future__ import annotations

import re


class TriageService:
    _patterns = (
        ("panic", re.compile(r"\b(p\u00e2nico|ataque de p\u00e2nico)\b", flags=re.IGNORECASE)),
        ("burnout", re.compile(r"\b(n\u00e3o aguento mais|esgotad[oa]|burnout)\b", flags=re.IGNORECASE)),
        ("self_harm", re.compile(r"\b(suic\u00eddio|me matar|tirar a vida)\b", flags=re.IGNORECASE)),
        ("anxiety", re.compile(r"\b(ansiedade|ansioso|ansiosa)\b", flags=re.IGNORECASE)),
        ("depression", re.compile(r"\b(depress\u00e3o|deprimid[oa])\b", flags=re.IGNORECASE)),
        ("insomnia", re.compile(r"\b(ins\u00f4nia|n\u00e3o consigo dormir)\b", flags=re.IGNORECASE)),
    )

    def triage(self, free_text: str) -> tuple[str, list[str], str]:
        signals: list[str] = []
        has_self_harm = False

        for label, pattern in self._patterns:
            if pattern.search(free_text):
                signals.append(label)
                if label == "self_harm":
                    has_self_harm = True

        if has_self_harm:
            return (
                "high",
                signals,
                "Encaminhamento imediato para apoio profissional. Se houver risco iminente, acione recursos de emerg\u00eancia locais.",
            )

        if len(signals) >= 3:
            return (
                "medium",
                signals,
                "Sugerir conversa com psic\u00f3logo(a) e acompanhamento pelo RH/SSO conforme pol\u00edtica interna.",
            )

        if len(signals) >= 1:
            return (
                "low",
                signals,
                "Oferecer recursos de bem-estar e convidar para triagem humana se necess\u00e1rio.",
            )

        return (
            "unknown",
            [],
            "N\u00e3o foram identificados sinais claros no texto. Recomenda-se uma avalia\u00e7\u00e3o humana quando apropriado.",
        )
