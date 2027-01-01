# Importing the libraries
import os
from pathlib import Path

# The model was converted with tf-keras (Keras 2), so it is loaded with tf-keras too
os.environ["TF_USE_LEGACY_KERAS"] = "1"

import cv2
import numpy as np
import tensorflow as tf
import tf_keras.utils as image
from helper.function import custom_decode_prediction
from tf_keras.models import load_model

# constants (paths are relative to the folder with this script)
BASE_DIR = Path(__file__).resolve().parent
ML_DIR = BASE_DIR.parent / "app" / "ml"
model_name = "steering_wheel_01"
class_model_name = "steering_wheel_01_classes"

model_path = ML_DIR / f"{model_name}.keras"
class_path = ML_DIR / f"{class_model_name}.json"
img_path = BASE_DIR / "test_dataset" / "image2.jpg"

# Loading of the saved model (architecture + weights in one file)
# compile=False: only inference is needed
network_loaded = load_model(model_path, compile=False)

# Upload picture using OpenCV
image_show = cv2.imread(str(img_path))
if image_show is None:
    raise FileNotFoundError(f"Could not load the image: {img_path}")

# Image preprocessing
img = image.load_img(img_path, target_size=(224, 224))
img_array = np.expand_dims(image.img_to_array(img), axis=0)
test_image = tf.keras.applications.mobilenet_v2.preprocess_input(img_array)

# Prediction and decoding
prediction = network_loaded.predict(test_image)
prediction_label = custom_decode_prediction(
    prediction, top=1, class_list_path=str(class_path)
)
print(prediction_label)

label = prediction_label[0][0][0]
percent = prediction_label[0][0][1] * 100
image_info = "%s (%.2f%%)" % (label, percent)
print("Nazov triedy a predikcia v percentach:", image_info)

# Showing the picture with title and prediction in percent
cv2.putText(
    image_show,
    image_info,
    (50, 150),
    cv2.FONT_HERSHEY_SIMPLEX,
    2.5,
    (0, 0, 255),
    4,
    cv2.LINE_AA,
)
image_show = cv2.resize(image_show, None, fx=0.3, fy=0.3)

cv2.imshow("Photo", image_show)
cv2.waitKey(0)
cv2.destroyAllWindows()
