import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import DataUpload from './pages/DataUpload';
import BenfordAnalysis from './pages/BenfordAnalysis';
import TemporalAnalysis from './pages/TemporalAnalysis';
import RiskScoring from './pages/RiskScoring';
import DuplicateDetection from './pages/DuplicateDetection';
import BehavioralProfiling from './pages/BehavioralProfiling';
import NLQuery from './pages/NLQuery';
import AuditReport from './pages/AuditReport';

function App() {
    return (
        <Router>
            <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/upload" element={<DataUpload />} />
                <Route path="/benford" element={<BenfordAnalysis />} />
                <Route path="/temporal" element={<TemporalAnalysis />} />
                <Route path="/risk" element={<RiskScoring />} />
                <Route path="/duplicates" element={<DuplicateDetection />} />
                <Route path="/behavioral" element={<BehavioralProfiling />} />
                <Route path="/nlquery" element={<NLQuery />} />
                <Route path="/report" element={<AuditReport />} />
            </Routes>
        </Router>
    );
}

export default App;
