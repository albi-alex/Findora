from sentence_transformers import SentenceTransformer, util
import numpy as np

# Load the model globally so it's loaded only once
try:
    print("Loading Sentence Transformer globally...")
    model = SentenceTransformer('all-MiniLM-L6-v2')
    print("Model loaded successfully!")
except Exception as e:
    print(f"Error loading model: {e}")
    model = None

def calculate_similarity(text1: str, text2: str) -> float:
    if not model:
        print("Model not loaded, returning 0.0")
        return 0.0
    
    try:
        # Compute embeddings
        embedding1 = model.encode(text1, convert_to_tensor=True)
        embedding2 = model.encode(text2, convert_to_tensor=True)

        # Compute cosine similarity
        cosine_scores = util.cos_sim(embedding1, embedding2)
        score = cosine_scores[0][0].item()
        
        # Ensure score is between 0 and 1, then convert to percentage
        return max(0.0, score) * 100
    except Exception as e:
        print(f"Error calculating similarity: {e}")
        return 0.0
