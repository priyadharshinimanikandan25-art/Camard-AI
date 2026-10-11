import { useState } from 'react';
import Navbar from '../components/Navbar';

const LANGUAGES = ['English', 'Tamil', 'Hindi'];

const mockReports = [
  {
    id: 1,
    title: 'Fight Detected — Main Entrance',
    time: '2026-08-12 08:30',
    risk: 'High',
    summary: {
      English: 'A fight involving three individuals was detected near the Main Gate at 08:30 AM. Immediate security intervention is recommended.',
      Tamil:   'காலை 08:30 மணிக்கு முதன்மை வாயிலில் மூன்று நபர்கள் சண்டையிடுவது கண்டறியப்பட்டது. உடனடி பாதுகாப்பு நடவடிக்கை பரிந்துரைக்கப்படுகிறது.',
      Hindi:   'सुबह 08:30 बजे मुख्य द्वार के पास तीन व्यक्तियों के बीच लड़ाई का पता चला। तत्काल सुरक्षा हस्तक्षेप की सिफारिश की जाती है।',
    },
  },
  {
    id: 2,
    title: 'Smoke Detected — Main Entrance',
    time: '2026-08-12 14:30',
    risk: 'High',
    summary: {
      English: 'Smoke was detected at Main Entrance at 02:30 PM. Fire safety protocol should be initiated immediately.',
      Tamil:   'பிற்பகல் 02:30 மணிக்கு முதன்மை வாயிலில் புகை கண்டறியப்பட்டது. தீ பாதுகாப்பு நடைமுறை உடனடியாக தொடங்கப்பட வேண்டும்.',
      Hindi:   'दोपहर 02:30 बजे मुख्य प्रवेश द्वार पर धुआं देखा गया। तुरंत अग्नि सुरक्षा प्रोटोकॉल शुरू किया जाना चाहिए।',
    },
  },
  {
    id: 3,
    title: 'Unauthorized Entry — Parking Lot',
    time: '2026-08-12 09:15',
    risk: 'High',
    summary: {
      English: 'An unauthorized individual was detected attempting to enter through the Parking Lot at 09:15 AM. Security personnel should be alerted.',
      Tamil:   'காலை 09:15 மணிக்கு நிறுத்துமிடத்தில் அங்கீகாரமற்ற நபர் நுழைய முயற்சித்தது கண்டறியப்பட்டது.',
      Hindi:   'सुबह 09:15 बजे पार्किंग लॉट से एक अनधिकृत व्यक्ति प्रवेश का प्रयास करते हुए पाया गया।',
    },
  },
];

const riskColor = {
  High:   'bg-red-500/20 text-red-400',
  Medium: 'bg-yellow-500/20 text-yellow-400',
  Low:    'bg-green-500/20 text-green-400',
};

export default function ReportsPage() {
  const [lang, setLang] = useState('English');
  const [expanded, setExpanded] = useState(null);

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-slate-900">
      <Navbar pageTitle="AI Reports" />

      <main className="flex-1 p-6 space-y-6">

        {/* Language selector */}
        <div className="flex items-center gap-3">
          <span className="text-slate-400 text-sm">Report Language:</span>
          {LANGUAGES.map((l) => (
            <button
              key={l}
              onClick={() => setLang(l)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                lang === l
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-800 text-slate-300 border border-slate-600 hover:bg-slate-700'
              }`}
            >
              {l}
            </button>
          ))}
          <span className="ml-auto text-xs text-slate-500">
            Powered by LLM — Week 8 integration pending
          </span>
        </div>

        {/* Report cards */}
        <div className="space-y-4">
          {mockReports.map((report) => (
            <div
              key={report.id}
              className="bg-slate-800 border border-slate-700 rounded-xl p-5"
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-3 mb-1">
                    <h3 className="text-white font-semibold">{report.title}</h3>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${riskColor[report.risk]}`}>
                      {report.risk} Risk
                    </span>
                  </div>
                  <p className="text-slate-400 text-xs">{report.time}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setExpanded(expanded === report.id ? null : report.id)}
                    className="text-sm text-blue-400 hover:underline"
                  >
                    {expanded === report.id ? 'Collapse' : 'Read Report'}
                  </button>
                  <button className="text-sm text-slate-400 hover:text-white">
                    Export PDF
                  </button>
                </div>
              </div>

              {expanded === report.id && (
                <div className="mt-4 bg-slate-700/50 rounded-lg p-4 border-l-4 border-blue-500">
                  <p className="text-slate-300 text-sm leading-relaxed italic">
                    "{report.summary[lang]}"
                  </p>
                  <p className="text-slate-500 text-xs mt-3">
                    — AI Generated Report &bull; {lang}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>

      </main>
    </div>
  );
}
