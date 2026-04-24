import requests

url = "http://localhost:8000/predict"

test_messages = [
    "Bonjour",
    "CC",
    "bnj",
    "salam",
    "test",
    "je veux des tuyaux goutte a goutte", # Should be classified correctly as irrigation_gag
    "xyz123" # Should be handled by confidence threshold
]

for msg in test_messages:
    try:
        response = requests.post(url, json={"message": msg})
        data = response.json()
        print(f"Message: '{msg}'")
        print(f"  Category: {data.get('category')}")
        print(f"  Label: {data.get('label')}")
        print(f"  Solution: {data.get('solution')[:100]}...")
        print("-" * 30)
    except Exception as e:
        print(f"Error for '{msg}': {e}")
