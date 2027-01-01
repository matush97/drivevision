# Importing the libraries
import json


# Functions
def custom_decode_prediction(prediction, top=1, class_list_path="mobileNet_1.json"):
    with open(class_list_path) as f:
        class_index = json.load(f)

    results = []
    for pred in prediction:
        top_indices = pred.argsort()[-top:][::-1]
        result = [tuple(class_index[str(i)]) + (pred[i],) for i in top_indices]
        result.sort(key=lambda x: x[1], reverse=True)
        results.append(result)
    return results
