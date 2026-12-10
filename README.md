# Verity — Fake News Detection Website

A responsive college-project prototype for reviewing news text and highlighting misinformation-risk signals.

## Features
- Professional responsive dashboard UI
- Text analyzer with risk signal score and reasons
- Sample text buttons, character limit, and analysis counter
- Flask backend API
- Transparent demo mode that works immediately
- Optional local model training workflow
- No database; submitted text is not stored by this application

## Important limitation
The default demo mode is a **pattern-based signal checker**, not a fact-checker and not a reliable fake-news classifier. It detects selected wording patterns and missing context only. A low score does not prove a claim is true, and a high score does not prove it is false. Always verify claims using original documents and multiple independent, reputable sources.

## Run on Windows
1. Install Python 3.10 or newer.
2. Extract this project folder.
3. Open Command Prompt inside the project folder.
4. Run:

   ```bash
   py -m venv venv
   venv\\Scripts\\activate
   pip install -r requirements.txt
   python app.py
   ```

5. Open http://127.0.0.1:5000 in your browser.

## Optional: train a real baseline ML model
For a better college demonstration, obtain a legally usable, labeled dataset such as the ISOT Fake News Dataset. Prepare a CSV named `news_dataset.csv` with these columns:

- `text`: article or news content
- `label`: `fake` or `real` (or `1` / `0`, as described below)

Install training dependencies:

```bash
pip install pandas scikit-learn
```

Then run:

```bash
python train_model.py news_dataset.csv
```

The script writes `model.json`. Restart the Flask app. The dashboard will show **ML model active**.

Dataset labels are mapped as `fake` / `1` = higher-risk class and `real` / `0` = lower-risk class. This is a baseline educational classifier, not an authoritative truth detector. Evaluate it on a held-out test set and report precision, recall, F1-score, and confusion matrix in your project report.

## API
`POST /api/analyze`

JSON body:

```json
{"text": "Paste news content here"}
```

Returns a label, risk score, explanation signals, and disclaimer.
