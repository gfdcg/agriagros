import csv
import random

# Definizione categorie e frasi di esempio (Français e Darija Romanisée)
data = [
    # Categorie: irrigation, energie, plantation
    ("irrigation_gag", "J'ai un problème d'eau dans mon champ"),
    ("irrigation_gag", "problème irrigation goutte à goutte"),
    ("irrigation_gag", "plantes ne poussent pas bien manque d'eau"),
    ("irrigation_gag", "probleme d irrigation"),
    ("irrigation_gag", "installation goutte a goutte"),
    ("irrigation_gag", "tuyau percé"),
    ("irrigation_gag", "economie d eau"),
    ("irrigation_gag", "besoin de tuyaux 16mm"),
    ("irrigation_gag", "programmer arrosage"),
    ("irrigation_gag", "kit goutte a goutte"),
    ("irrigation_gag", "goutte a goutte"),
    ("irrigation_gag", "tuyau pehd 16mm"),
    ("irrigation_gag", "accessoires pour goutte à goutte"),
    ("irrigation_gag", "vannes pour tuyaux"),
    ("irrigation_gag", "chercher des goutteurs"),
    ("irrigation_gag", "besoin de tuyaux perces"),
    ("irrigation_gag", "arrosage localisé"),
    ("irrigation_gag", "systeme de micro arrosage"),
    ("irrigation_gag", "pompe pour petit tuyau"),
    ("irrigation_gag", "kit de dérivation"),
    ("irrigation_gag", "répartiteur d'eau"),
    ("irrigation_gag", "distributeur goutte à goutte"),
    ("irrigation_gag", "économiseur d'eau"),

    ("irrigation_aspersion", "besoin d un asperseur"),
    ("irrigation_aspersion", "irrigation par aspersion"),
    ("irrigation_aspersion", "pivot agricole"),
    ("irrigation_aspersion", "canon a eau"),
    ("irrigation_aspersion", "sprinkler"),
    ("irrigation_aspersion", "systeme pivot"),
    ("irrigation_aspersion", "arrosage par canon"),
    ("irrigation_aspersion", "pompe pour asperseur"),
    ("irrigation_aspersion", "tuyaux pour aspersion"),
    ("irrigation_aspersion", "canons d arrosage"),
    ("irrigation_aspersion", "sprinkleurs"),
    ("irrigation_aspersion", "installation pivot central"),
    ("irrigation_aspersion", "cherche asperseurs"),
    ("irrigation_aspersion", "devis pour aspersion"),
    ("irrigation_aspersion", "systeme pluie artificielle"),
    ("irrigation_aspersion", "arroseurs automatiques"),
    ("irrigation_aspersion", "pistolet d arrosage champ"),
    ("irrigation_aspersion", "pivot mobile irrigation"),
    ("irrigation_aspersion", "matériel aspersion céréales"),
    ("irrigation_aspersion", "arrosage par le haut"),

    ("energie", "la pompe ne marche plus"),
    ("energie", "problème électricité"),
    ("energie", "besoin de panneaux solaires"),
    ("energie", "tous les générateurs sont en panne"),
    ("energie", "pompe en panne"),
    ("energie", "panne courante electrique"),
    ("energie", "moteur de puits en panne"),
    ("energie", "besoin d'energie solaire"),
    ("energie", "panneau solaire ne charge pas"),
    ("energie", "onduleur en panne"),
    ("energie", "batterie de pompe vide"),
    ("energie", "tension électrique instable"),
    ("energie", "installation photovoltaique"),
    ("energie", "photovoltaique pour pompage"),
    ("energie", "panneaux solaires monocristallins"),
    ("energie", "onduleur solaire hybride"),
    ("energie", "batterie gel 12v"),
    ("energie", "électricité solaire champ"),
    ("energie", "groupe electrogene"),
    ("energie", "installation de panneaux pour pompe"),
    # Nouvelles phrases critiques : pompe + hectares
    ("energie", "j ai 2 hectare et je veux implementer une pompe"),
    ("energie", "besoin d une pompe pour mes hectares"),
    ("energie", "je veux installer une pompe sur mon champ de 5 hectares"),
    ("energie", "quelle pompe pour 2 hectares"),
    ("energie", "pompe d eau pour champ"),
    ("energie", "implementer une pompe agricole"),
    ("energie", "j ai besoin d une pompe"),
    ("energie", "acheter une pompe"),
    ("energie", "pompe pour arroser mon champ"),
    ("energie", "installer pompe eau"),
    ("energie", "pompe electrique agricole"),
    ("energie", "pompe solaire pour mon exploitation"),
    ("energie", "quelle puissance de pompe pour 1 ha"),
    ("energie", "besoin d une motopompe"),
    ("energie", "motopompe pour irrigation"),
    ("energie", "pompe submersible puits"),
    ("energie", "je veux une pompe d eau"),
    ("energie", "acheter motopompe"),
    ("energie", "j ai besoin d une pompe"),
    ("energie", "cherche pompe"),
    ("energie", "pompe d'eau"),

    
    ("plantation", "je veux planter un hectare de ble"),
    ("plantation", "besoin de semences pour mon champ"),
    ("plantation", "comment planter du mais"),
    ("plantation", "projet de culture sur 5 hectares"),
    ("plantation", "planter des tomates sur 5000m2"),
    ("plantation", "estimer les besoins pour plantation"),
    ("plantation", "commencer un projet agricole"),
    ("plantation", "jachere et plantation"),
    ("plantation", "besoin de graines et engrais"),
    ("plantation", "combien de plants pour un ha"),
    ("plantation", "planter un hectare de mais"),
    ("plantation", "surface agricole et semis"),
    ("plantation", "mon projet de culture"),
    ("plantation", "culture maraîchère"),
    ("plantation", "culture de blé tendre"),
    ("plantation", "j ai 1 hectare et je veux planter"),
    ("plantation", "estimation plantation projet"),
    ("plantation", "besoin de conseil pour planter"),
    
    # Nouvelles phrases pour équilibrer les nombres et fautes de frappe
    ("plantation", "j ai 2 hectare et je veux plantee de tomate"),
    ("plantation", "je veux planter des tomates sur 2 hectares"),
    ("plantation", "projet de 3 hectares de ble"),
    ("plantation", "comment planter 10 hectares de mais"),
    ("plantation", "je veux plantee 2 hectare"),
    ("plantation", "j ai 5 hectare je veux cultiver au maroc"),
    ("plantation", "quelle quantité de semences pour 2 ha"),

    # Catégorie Santé des plantes et Traitements
    ("maladie_traitement", "j'ai une maladie sur mes plantes"),
    ("maladie_traitement", "les feuilles de mes tomates jaunissent"),
    ("maladie_traitement", "besoin d un fongicide pour mon champ"),
    ("maladie_traitement", "mes plantes sont malades"),
    ("maladie_traitement", "pucerons sur mes cultures"),
    ("maladie_traitement", "traitement contre les insectes"),
    ("maladie_traitement", "comment soigner mes arbres"),
    ("maladie_traitement", "pesticide pour blé"),
    ("maladie_traitement", "taches noires sur les feuilles"),
    ("maladie_traitement", "mes tomates sont attaquées par une maladie"),
    ("maladie_traitement", "insectes détruisent ma récolte"),
    ("maladie_traitement", "carence en fer traitement rapide"),
    ("maladie_traitement", "fongicide bio pour olivier"),
    ("maladie_traitement", "produit phytosanitaire besoin"),
    ("maladie_traitement", "quel traitement pour la jaunisse des feuilles"),
]

# Augmentation de données simple (répétition avec légères variations)
expanded_data = []
for i in range(25): # Augmenté à 25 pour compenser la perte de catégories
    for label, text in data:
        # Ajout de bruit léger (majuscules, points...)
        text_var = text
        if random.random() > 0.5: text_var = text_var.upper()
        if random.random() > 0.4: text_var = text_var + "!"
        if random.random() > 0.4: text_var = text_var + "?"
        expanded_data.append([label, text_var])

# Enregistrement en CSV
with open('agri_agent/data.csv', 'w', newline='', encoding='utf-8') as f:
    writer = csv.writer(f)
    writer.writerow(['label', 'text'])
    writer.writerows(expanded_data)

print(f"Jeu de données spécialisé généré avec {len(expanded_data)} exemples.")
