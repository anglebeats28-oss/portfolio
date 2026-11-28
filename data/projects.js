window.portfolioProjects = [
  {
    "id": "401-tax-pdf",
    "title": "401 營業稅申報書 PDF 批次處理與資料彙整",
    "summary": "批次擷取多份 401 申報書的指定資料，減少逐份開啟、擷取及整理的重複作業。",
    "status": "已錄製展示",
    "background": "企業在處理多份 401 營業人銷售額與稅額申報書時，需要擷取指定資料，供後續作業使用。",
    "solution": "建立批次處理工具，從多份申報書擷取指定資料，集中整理為可供後續使用的結構化資料。",
    "categories": [
      "會計自動化",
      "財稅自動化",
      "PDF 資料處理"
    ],
    "painPoints": [
      "人工逐份開啟申報書、找出指定資料並整理，會產生大量重複作業。",
      "人工轉錄存在輸入錯誤的可能性。"
    ],
    "features": [
      "多份 401 申報書批次處理",
      "指定欄位資料擷取",
      "資料整理與彙整"
    ],
    "benefits": [
      "批次執行重複的資料擷取步驟，減少逐份開啟與轉錄的需求。",
      "集中整理原本分散在多份申報書中的資料，供後續作業使用。"
    ],
    "technologies": [
      "PDF",
      "Python",
      "OCR",
      "Excel"
    ],
    "inputs": [
      "多份 401 營業人銷售額與稅額申報書 PDF"
    ],
    "outputs": [
      "彙整後的結構化資料"
    ],
    "published": true,
    "order": 10,
    "workflow": [
      {
        "title": "輸入申報書",
        "description": "準備多份 401 申報書 PDF。"
      },
      {
        "title": "批次擷取",
        "description": "從各份申報書取得指定資料。"
      },
      {
        "title": "彙整資料",
        "description": "將擷取結果整理為結構化資料。"
      }
    ],
    "thumbnail": {
      "src": "./assets/images/401-thumbnail.webp",
      "alt": "多份 401 PDF 文件彙整成結構化資料的示意圖"
    },
    "video": {
      "type": "mp4",
      "src": "./assets/videos/401-demo.mp4",
      "poster": "./assets/images/401-thumbnail.webp"
    }
  }
];
