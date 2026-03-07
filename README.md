# தமிழ் → Tanglish Converter

Full-stack Tamil Unicode to Tanglish transliteration web app.

## Project Structure

```
/
├── frontend/
│   └── index.html        ← Open directly in browser (works standalone)
│
└── backend/
    ├── server.js          ← Node.js Express REST API
    └── package.json
```

---

## Frontend

Just open `frontend/index.html` in any browser — **no build step needed**.

Features:
- Live conversion as you type (local engine)
- API Mode (connects to backend) + Local Mode (in-browser engine)
- Copy / Download output
- Conversion history (last 5)
- Stats: char count, word count, ratio, time
- API health indicator

---

## Backend API

### Setup
```bash
cd backend
npm install
node server.js
```

Server starts at **http://localhost:3001**

### Endpoints

#### `GET /api/health`
```json
{ "status": "ok", "message": "Tamil Tanglish API is running 🎉" }
```

#### `POST /api/convert`
```json
// Request
{ "text": "வணக்கம் உலகம்" }

// Response
{
  "original": "வணக்கம் உலகம்",
  "tanglish": "vanakkam ulagam",
  "charCount": 14,
  "wordCount": 2
}
```

#### `POST /api/convert/batch`
```json
// Request
{ "texts": ["வணக்கம்", "நன்றி"] }

// Response
{ "results": [...], "count": 2 }
```

---

## Transliteration Reference

| Tamil | Tanglish |
|-------|----------|
| வணக்கம் | vanakkam |
| நன்றி | nanri |
| தமிழ் | thamizh |
| அம்மா | ammaa |
| அப்பா | appaa |
