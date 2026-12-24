"""Words that say nothing about a query's topic, in the languages the Owner speaks.

"Alex" is one of them, and so are the verbs that most questions about him are built with ("know",
"worked").
"""

from typing import Final

_ENGLISH: Final = """
a about alex am an and any are as at be been but by can could did do does for from had has have he
her him his how i if in into is it its me my no not of on or our s should so some t than that the
their them there these they this those to was we were what when where which who whom whose why
will with would you your
didn doesn don isn wasn
ever experience familiar know known knows use used uses using work worked working works
"""
_GERMAN: Final = """
aber als am auf aus bei das dem den der des die ein eine einem einen einer er es für hat ihm ist
kann mit nach oder sein seine sich sie sind um und von vor war was welche welcher welches wenn wer
wie wo zu zum zur
erfahrung gemacht kennen kennt
"""
_SPANISH: Final = """
al como con cuál cuándo cómo de del dónde el en es esta este fue ha la las lo los más o para por
qué que quién se sin su sus un una y
conoce experiencia sabe tiene
"""
_RUSSIAN: Final = """
алекс алекса алексу алексом в во где для его есть и из как какая какие какой когда ли на не о он
от по при с со у что это
знает опыт работает работал
"""

COMMON_WORDS: Final = frozenset((_ENGLISH + _GERMAN + _SPANISH + _RUSSIAN).split())
