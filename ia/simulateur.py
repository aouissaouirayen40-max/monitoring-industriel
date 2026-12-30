import requests
import pandas as pd
import time

# Charger le dataset
df = pd.read_csv("ai4i2020.csv")

print(f"✅ Dataset chargé : {len(df)} lignes")
print("🚀 Démarrage de la simulation...")
print("─" * 50)

# ID des machines dans PostgreSQL
machines = [1, 2, 3]

for index, row in df.iterrows():
    try:
        # Choisir la machine
        machine_id = machines[index % 3]

        # Vraies températures du CSV converties en Celsius
        temperature         = round(float(row["Air temperature [K]"]) - 273.15, 2)
        process_temperature = round(float(row["Process temperature [K]"]) - 273.15, 2)
        vitesse             = int(row["Rotational speed [rpm]"])
        couple              = round(float(row["Torque [Nm]"]), 2)
        usure               = int(row["Tool wear [min]"])

        # Envoyer au backend Elysia
        response = requests.post(
            "http://localhost:3000/api/mesures",
            json={
                "machine_id":          machine_id,
                "temperature":         temperature,
                "process_temperature": process_temperature,
                "vitesse":             vitesse,
                "couple":              couple,
                "usure":               usure
            },
            timeout=5
        )

        data    = response.json()
        analyse = data.get("analyse", {})

        # Afficher le résultat
        if analyse.get("anomalie"):
            print(f"🚨 Ligne {index} | Machine {machine_id} | "
                  f"Temp: {temperature}°C | Process: {process_temperature}°C | "
                  f"Score: {analyse.get('score')} | "
                  f"Type: {analyse.get('type_panne')} | ANOMALIE !")
        else:
            print(f"✅ Ligne {index} | Machine {machine_id} | "
                  f"Temp: {temperature}°C | Process: {process_temperature}°C | "
                  f"Score: {analyse.get('score')} | Normal")

        # Attendre 1 seconde
        time.sleep(1)

    except Exception as e:
        print(f"❌ Erreur ligne {index} : {e}")
        time.sleep(1)