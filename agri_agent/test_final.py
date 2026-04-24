import requests

tests = [
    ("j ai besoin du tiyaux et des pompe",        "Besoins Multiples (pompe + tuyaux)"),
    ("j ai une maladie sur mais plante",           "Sante des Plantes"),
    ("JE VEUX PLANTER du tomate sur 8hectar",      "Plantation Tomate 8ha"),
    ("j ai 2 hectare et je veux implementer une pompe", "Energie/Pompe"),
    ("asperseur pour mon champ",                   "Irrigation Aspersion"),
    ("bonjour",                                    "Accueil"),
]

for msg, expected in tests:
    r = requests.post("http://localhost:8000/predict", json={"message": msg})
    d = r.json()
    print(f"[{expected}]")
    print(f"  MSG   : {msg}")
    print(f"  LABEL : {d['label']}")
    print(f"  SEARCH: {d['search_term'][:70]}")
    print()
