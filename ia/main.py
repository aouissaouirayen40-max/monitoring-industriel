from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import pandas as pd
import numpy as np
from sklearn.neighbors import LocalOutlierFactor
from sklearn.ensemble import IsolationForest
from sklearn.svm import OneClassSVM
from sklearn.model_selection import train_test_split
from sklearn.metrics import precision_score, recall_score, f1_score
import uvicorn

app = FastAPI(title="Monitoring Industriel IA", version="3.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Charger le dataset ──────────────────────────────────────
df = pd.read_csv("ai4i2020.csv")

colonnes = [
    "Air temperature [K]",
    "Process temperature [K]",   # ✅ Correction 3 : valeur réelle du CSV
    "Rotational speed [rpm]",
    "Torque [Nm]",
    "Tool wear [min]"
]

# ── Correction 1 : Diviser en train/test ───────────────────
df_normal   = df[df["Machine failure"] == 0]
df_anomalie = df[df["Machine failure"] == 1]

# 80% train / 20% test sur les données normales
df_train, df_test_normal = train_test_split(
    df_normal, test_size=0.2, random_state=42
)

# Dataset de test complet (normal + anomalies)
df_test = pd.concat([df_test_normal, df_anomalie])
X_train = df_train[colonnes].values
X_test  = df_test[colonnes].values
y_test  = df_test["Machine failure"].values

print(f"✅ Dataset chargé : {len(df)} lignes")
print(f"📊 Entraînement  : {len(X_train)} mesures normales (80%)")
print(f"📊 Test          : {len(X_test)} mesures ({len(df_test_normal)} normales + {len(df_anomalie)} pannes)")

# ── Entraîner les 3 modèles sur X_train uniquement ─────────
print("\n🔄 Entraînement LOF...")
modele_lof = LocalOutlierFactor(
    n_neighbors=20, contamination=0.034, novelty=True
)
modele_lof.fit(X_train)

print("🔄 Entraînement Isolation Forest...")
modele_if = IsolationForest(
    contamination=0.034, random_state=42
)
modele_if.fit(X_train)

print("🔄 Entraînement One-Class SVM...")
modele_svm = OneClassSVM(kernel="rbf", nu=0.034)
modele_svm.fit(X_train)

print("✅ Les 3 modèles sont prêts !")

# ── Correction 2 : Évaluation sur X_test (données non vues) ─
print("\n📊 ÉVALUATION SUR DONNÉES NON VUES (20% test) :")

def evaluer(modele, nom):
    pred      = modele.predict(X_test)
    pred_bin  = (pred == -1).astype(int)
    precision = round(precision_score(y_test, pred_bin, zero_division=0) * 100, 2)
    recall    = round(recall_score(y_test, pred_bin, zero_division=0) * 100, 2)
    f1        = round(f1_score(y_test, pred_bin, zero_division=0) * 100, 2)
    accuracy  = round((pred_bin == y_test).mean() * 100, 2)
    print(f"\n{nom}:")
    print(f"  Accuracy  : {accuracy}%  (mesures correctement classées)")
    print(f"  Précision : {precision}% (alertes déclenchées qui sont vraies pannes)")
    print(f"  Rappel    : {recall}%   (vraies pannes détectées)")
    print(f"  F1-Score  : {f1}%      (équilibre précision/rappel)")
    return {"accuracy": accuracy, "precision": precision, "recall": recall, "f1": f1}

resultats_lof = evaluer(modele_lof, "LOF (principal)")
resultats_if  = evaluer(modele_if,  "Isolation Forest")
resultats_svm = evaluer(modele_svm, "One-Class SVM")

print("\n🏆 Meilleur F1-Score :", max(
    [("LOF", resultats_lof["f1"]),
     ("IF",  resultats_if["f1"]),
     ("SVM", resultats_svm["f1"])],
    key=lambda x: x[1]
))

# ── Seuil LOF ──────────────────────────────────────────────
scores_train = modele_lof.decision_function(X_train)
seuil = float(np.percentile(scores_train, 5))
print(f"\n📊 Seuil LOF : {seuil:.4f}")

# ── Modèle de données ───────────────────────────────────────
class Mesure(BaseModel):
    temperature:         float   # température air en Celsius
    process_temperature: float   # ✅ Correction 3 : température process en Celsius
    vitesse:             float
    couple:              float
    usure:               float

@app.get("/status")
def status():
    return {
        "status": "✅ Service IA en ligne",
        "version": "3.0.0",
        "evaluation": {
            "LOF": resultats_lof,
            "Isolation_Forest": resultats_if,
            "One_Class_SVM": resultats_svm
        }
    }

@app.get("/comparaison")
def comparaison():
    return {
        "methode_evaluation": "Train/Test split 80/20 — données non vues",
        "resultats": [
            {"algorithme": "LOF",              **resultats_lof,  "role": "principal"},
            {"algorithme": "Isolation Forest", **resultats_if,   "role": "secondaire"},
            {"algorithme": "One-Class SVM",    **resultats_svm,  "role": "secondaire"},
        ]
    }

@app.post("/analyser")
def analyser(mesure: Mesure):
    # ✅ Correction 3 : utiliser les vraies valeurs en Kelvin
    air_temp     = mesure.temperature + 273.15
    process_temp = mesure.process_temperature + 273.15  # valeur réelle du CSV

    données = np.array([[
        air_temp,
        process_temp,
        mesure.vitesse,
        mesure.couple,
        mesure.usure
    ]])

    # Prédictions des 3 algorithmes
    pred_lof  = int(modele_lof.predict(données)[0])
    score_lof = float(modele_lof.decision_function(données)[0])
    pred_if   = int(modele_if.predict(données)[0])
    pred_svm  = int(modele_svm.predict(données)[0])

    # Vote majoritaire
    votes    = [pred_lof, pred_if, pred_svm].count(-1)
    anomalie = votes >= 2

    # Score normalisé 0-1
    score_norm = round(float(max(0.0, min(1.0, (seuil - score_lof) / (abs(seuil) + 0.001)))), 2)
    if not anomalie:
        score_norm = round(float(max(0.0, min(0.4, score_norm))), 2)

    # Type de panne
    if mesure.temperature > 70:
        type_panne = "HDF"
    elif mesure.usure > 200:
        type_panne = "TWF"
    elif mesure.vitesse < 1200:
        type_panne = "PWF"
    elif mesure.couple > 65:
        type_panne = "OSF"
    else:
        type_panne = "Normal"

    # Niveau
    if anomalie and votes == 3:
        niveau = "critique"
    elif anomalie:
        niveau = "avertissement"
    else:
        niveau = "normal"

    return {
        "score":      score_norm,
        "anomalie":   anomalie,
        "confirme":   votes >= 2,
        "type_panne": type_panne,
        "niveau":     niveau
    }

if __name__ == "__main__":
    uvicorn.run(app, host="127.0.0.1", port=8000)