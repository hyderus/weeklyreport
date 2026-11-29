# MFI Weekly Report Generator & Multi-Officer Consolidation Engine

A standalone Microfinance (MFI) weekly reporting system with full multi-officer aggregation, automated financial calculations, and official MRA/PKSF standard report generation.

---

## 🌟 মূল বৈশিষ্ট্যসমূহ (Key Features)

1. **মাল্টি-অফিসার সমন্বিত প্রতিবেদন (Multi-Officer Consolidated Report):**
   - একাধিক মাঠ কর্মকর্তার (Field Officers) সাপ্তাহিক আদায় ও বিতরণের তথ্য পাশাপাশি বিশ্লেষণ।
   - কর্মকর্তাভিত্তিক সাব-টোটাল এবং সম্পূর্ণ শাখার সর্বমোট (Grand Consolidated Total) স্বয়ংক্রিয় হিসাব।
   - কর্মকর্তাভিত্তিক আদায় হার (Recovery / Realization Rate %) এবং পারফরম্যান্স তুলনা।

2. **অফিসিয়াল ২৭-কলাম সাপ্তাহিক ঋণ বিবরণী (Official 27-Column Weekly Loan Sheet):**
   - MRA / PKSF নির্দেশিত প্রমিত ২৭টি কলাম:
     - ঋণ গ্রহীতার সংখ্যা (এ পর্যন্ত, বর্তমান, এ সপ্তাহে, খেলাপী)
     - ঋণ বিতরণ ও সার্ভিস চার্জ ধার্য্য (আসল ও সুদের ভাগ)
     - প্রারম্ভিক স্থিতি, চলতি পাওনা এবং আদায় (অগ্রীম, বকেয়া, মোট)
     - সপ্তাহ শেষে স্থিতি ও বকেয়া
     - পূর্ণ পরিশোধিত ঋণের হিসাব (চলতি ও ক্রমপুঞ্জিত)

3. **সাপ্তাহিক সঞ্চয় স্থিতি ও লেনদেন বিবরণী (Weekly Savings Statement):**
   - সদস্য সংখ্যা, প্রারম্ভিক স্থিতি, চলতি সপ্তাহে সঞ্চয় আদায় ও সঞ্চয় ফেরত এবং সমাপনী স্থিতি।

4. **নগদ অর্থ ও ব্যাংক স্থিতি সমন্বয় (Cash & Bank Reconciliation):**
   - প্রারম্ভিক ক্যাশ + ঋণ আদায় + সঞ্চয় আমানত - ঋণ বিতরণ - সঞ্চয় ফেরত = সমাপনী ক্যাশ ব্যালেন্স।

5. **মাইক্রোফিন্যান্স কিস্তি ক্যালকুলেটর (MRA Loan Schedule Calculator):**
   - বাংলাদেশে প্রচলিত মান অনুযায়ী প্রতি ১,০০০ টাকায় ২৫ টাকা সাপ্তাহিক কিস্তি (P / 40) ভিত্তিতে প্রথম ৪৫ সপ্তাহের নিয়মিত কিস্তি এবং ৪৬তম সপ্তাহে অবশিষ্ট হিসাব সমন্বয়।
   - প্রতি সপ্তাহে আসল ও সার্ভিস চার্জের নিখুঁত পূর্ণসংখ্যা ভিত্তিক বিভাজন।

6. **ইন্টারেক্টিভ ডাটা এডিটর ও সিমুলেটর:**
   - নতুন মাঠ কর্মকর্তা ও সমিতি যোগ করা।
   - লাইভ অংক পরিবর্তন করে তাত্ক্ষণিক সমন্বিত ফলাফল দেখা।

7. **প্রিন্ট-অপটিমাইজড ভিউ (A4 / Legal Landscape Ready):**
   - ব্রাউজারের প্রিন্ট ডায়ালগ থেকে একক ক্লিকে পরিচ্ছন্ন ল্যান্ডস্কেপ প্রিন্ট কপি তৈরি।

---

## 🧮 হিসাব ও সূত্রাবলি (Formulas & Logic)

| পরিমাপক (Metric) | সূত্র / হিসাব পদ্ধতি (Formula) |
| :--- | :--- |
| **সাপ্তাহিক কিস্তি (Weekly Installment)** | $\text{Default Weekly} = \text{round}\left(\frac{\text{Principal}}{40 \times \text{Multiplier}}\right)$ |
| **মোট প্রদেয় (Total Repayment)** | $\text{Principal} + \text{Service Charge}$ |
| **চলতি সপ্তাহের মোট পাওনা (Total Due)** | $\text{Due Principal} + \text{Due Interest}$ |
| **আদায় হার % (Recovery Rate %)** | $\frac{\text{Total Recovered}}{\text{Total Due}} \times 100$ |
| **সমাপনী আসল স্থিতি (Ending Principal)** | $\text{Opening Principal} + \text{Disbursed This Week} - \text{Recovered Principal}$ |
| **সমাপনী সার্ভিস চার্জ স্থিতি (Ending Interest)** | $\text{Opening Interest} + \text{SC Assessed} - \text{Recovered Interest}$ |
| **নিট ক্যাশ ইনফ্লো (Net Cash Inflow)** | $(\text{Loan Recovered} + \text{Savings Deposited}) - (\text{Loan Disbursed} + \text{Savings Refunded})$ |
| **সমাপনী ক্যাশ (Closing Cash)** | $\text{Opening Cash} + \text{Net Cash Inflow}$ |

---

## 🚀 ইন্সটলেশন ও রান করার নিয়ম (Quick Start)

### ১. ক্লোন বা ডিরেক্টরিতে প্রবেশ করুন:
```bash
cd c:\Users\hosom\OneDrive\Desktop\weeklyreport
```

### ২. ডিপেন্ডেন্সি ইন্সটল করুন (যদি না করা থাকে):
```bash
npm install
```

### ৩. ডেভেলপমেন্ট সার্ভার চালু করুন:
```bash
npm run dev
```
সার্ভারটি ডিফল্টভাবে **http://localhost:3001** এ চালু হবে (যাতে মূল ৩০০০ পোর্টের সাথে কোনো কনফ্লিক্ট না হয়)।

### ৪. প্রডাকশন বিল্ড তৈরি:
```bash
npm run build
npm run start
```

---

## 📁 প্রজেক্ট স্ট্রাকচার (Project Structure)

```
weeklyreport/
├── src/
│   ├── app/
│   │   ├── globals.css              # Print & Tailwind CSS styling
│   │   ├── layout.tsx               # HTML layout
│   │   └── page.tsx                 # Main multi-officer weekly reporting interface
│   ├── components/
│   │   ├── MultiOfficerConsolidatedView.tsx  # Executive Dashboard & Multi-Officer Table
│   │   ├── WeeklyLoanReportView.tsx          # Official 27-Column MRA Loan Report
│   │   ├── WeeklySavingsReportView.tsx       # 16-Column Savings Statement
│   │   ├── InteractiveCalculator.tsx         # Loan Schedule & Installment Splitter
│   │   └── CustomDataEditor.tsx              # Dynamic Data Entry & Officer Editor
│   └── lib/
│       ├── date-utils.ts            # Bangla digit formatters & Week date calculations
│       ├── loan-calculator.ts       # Core MFI loan formulas & schedules
│       ├── report-engine.ts         # Multi-officer aggregation & balance calculators
│       └── sample-data.ts           # Realistic multi-officer demo dataset
├── package.json
├── tsconfig.json
├── tailwind.config.js
└── README.md
```

---

## 📄 লাইসেন্স
MIT License.
