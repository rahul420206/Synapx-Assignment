import React, { useState } from 'react';
import { Header } from './components/Header';
import { ClaimInput } from './components/ClaimInput';
import { AnalysisDashboard } from './components/AnalysisDashboard';
import { processClaimDocument } from './services/geminiService';
import { AgentDecision, ProcessingState, ClaimAttachment } from './types';

const App: React.FC = () => {
  const [claimText, setClaimText] = useState<string>('');   
  const [attachment, setAttachment] = useState<ClaimAttachment | null>(null);
  
  const [decision, setDecision] = useState<AgentDecision | null>(null);
  const [processingState, setProcessingState] = useState<ProcessingState>({ status: 'idle' });

  const handleProcess = async () => {
    if (!claimText.trim() && !attachment) return;

    setProcessingState({ status: 'analyzing' });
    setDecision(null);

    try {
      const input = attachment ? attachment : claimText;
      const result = await processClaimDocument(input);

      setDecision(result);
      setProcessingState({ status: 'complete' });
    } catch (error) {
      console.error(error);
      setProcessingState({ 
        status: 'error', 
        error: error instanceof Error ? error.message : "An unexpected error occurred."
      });
    }
  };

  const handleReset = () => {
    setClaimText('');                   
    setAttachment(null);                
    setDecision(null);
    setProcessingState({ status: 'idle' });
  };

  return (
    <div className="container">
      <Header />

      <main className="grid-layout">
        
        <section>
          <h2>Claim Document Input</h2>
          <ClaimInput 
            textValue={claimText}
            attachment={attachment}
            onTextChange={setClaimText}
            onAttachmentChange={setAttachment}
            onProcess={handleProcess}
            isProcessing={processingState.status === 'analyzing'}
            onReset={handleReset}
          />

          {processingState.status === 'error' && (
            <div className="error-msg">
              <strong>Error:</strong> {processingState.error}
            </div>
          )}
        </section>

        <section>
          <h2>Analysis Results</h2>
          {decision ? (
            <AnalysisDashboard decision={decision} />
          ) : (
            <div className="card" style={{ textAlign: 'center', color: '#999', padding: '50px' }}>
              <p>Waiting for input...</p>
              <small>Upload a PDF or enter text to see the agent's decision.</small>
            </div>
          )}
        </section>

      </main>
    </div>
  );
};

export default App;
