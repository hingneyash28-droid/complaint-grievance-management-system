"""Train a small, interpretable logistic-regression text model and export word weights.
Usage: python train_model.py news_dataset.csv
CSV columns: text,label. fake/1 = higher-risk class; real/0 = lower-risk class.
"""
import sys, json, re
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline
from sklearn.metrics import classification_report, confusion_matrix

if len(sys.argv) < 2:
    raise SystemExit("Usage: python train_model.py news_dataset.csv")
df = pd.read_csv(sys.argv[1])
if not {"text", "label"}.issubset(df.columns):
    raise SystemExit("CSV must contain 'text' and 'label' columns.")
df = df.dropna(subset=["text", "label"]).copy()
def map_label(v):
    s = str(v).strip().lower()
    if s in {"fake", "1", "false"}: return 1
    if s in {"real", "0", "true"}: return 0
    raise ValueError(f"Unsupported label: {v}. Use fake/real or 1/0.")
df["y"] = df["label"].apply(map_label)
if df["y"].nunique() != 2 or len(df) < 20:
    raise SystemExit("Need at least 20 rows containing both classes.")
X_train, X_test, y_train, y_test = train_test_split(
    df["text"].astype(str), df["y"], test_size=0.2, random_state=42, stratify=df["y"]
)
pipe = Pipeline([
    ("tfidf", TfidfVectorizer(max_features=12000, ngram_range=(1,2), stop_words="english", min_df=2)),
    ("clf", LogisticRegression(max_iter=1000, class_weight="balanced"))
])
pipe.fit(X_train, y_train)
pred = pipe.predict(X_test)
print(classification_report(y_test, pred, target_names=["real/lower-risk", "fake/higher-risk"]))
print("Confusion matrix (rows=true, columns=predicted):\n", confusion_matrix(y_test, pred))
vec, clf = pipe.named_steps["tfidf"], pipe.named_steps["clf"]
weights = dict(zip(vec.get_feature_names_out().tolist(), clf.coef_[0].tolist()))
out = {"weights": weights, "bias": float(clf.intercept_[0]), "label_mapping": {"1":"fake/higher-risk","0":"real/lower-risk"}}
with open("model.json", "w", encoding="utf-8") as f: json.dump(out, f)
print("Saved model.json. Restart app.py to load it.")
