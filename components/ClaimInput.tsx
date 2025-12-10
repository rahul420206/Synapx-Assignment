import React, { useRef } from 'react';
import { ClaimAttachment } from '../types';

interface ClaimInputProps {
  textValue: string;
  attachment: ClaimAttachment | null;
  onTextChange: (value: string) => void;
  onAttachmentChange: (file: ClaimAttachment | null) => void;
  onProcess: () => void;
  isProcessing: boolean;
  onReset: () => void;
}

export const ClaimInput: React.FC<ClaimInputProps> = ({ 
  textValue, 
  attachment,
  onTextChange, 
  onAttachmentChange,
  onProcess, 
  isProcessing,
  onReset
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.type === 'application/pdf') {
      const reader = new FileReader();
      reader.onload = (e) => {
        const base64String = (e.target?.result as string).split(',')[1];
        onAttachmentChange({
          name: file.name,
          mimeType: file.type,
          data: base64String
        });
        onTextChange(''); 
      };
      reader.readAsDataURL(file);
    } else {
      const reader = new FileReader();
      reader.onload = (e) => {
        onTextChange(e.target?.result as string);
        onAttachmentChange(null);
      };
      reader.readAsText(file);
    }
  };

  const hasContent = textValue.trim().length > 0 || attachment !== null;

  return (
    <div>
      <div style={{ marginBottom: '20px' }}>
        <label>Input Source</label>
        
        <div style={{ margin: '10px 0' }}>
          <input 
            ref={fileInputRef}
            type="file" 
            accept=".txt,.csv,.pdf" 
            onChange={handleFileUpload} 
          />
        </div>

        {attachment ? (
          <div className="file-preview">
            <strong>Attached Document:</strong><br/>
            {attachment.name}
            <br/><br/>
            <button onClick={() => {
              onAttachmentChange(null);
              if(fileInputRef.current) fileInputRef.current.value = '';
            }}>
              Remove File
            </button>
          </div>
        ) : (
          <textarea
            value={textValue}
            onChange={(e) => onTextChange(e.target.value)}
            placeholder="Paste FNOL text here or upload a file above..."
          />
        )}
      </div>

      <div style={{ display: 'flex', gap: '10px' }}>
        <button
          className="primary"
          onClick={onProcess}
          disabled={isProcessing || !hasContent}
        >
          {isProcessing ? 'Processing...' : 'Analyze Claim'}
        </button>
        
        {hasContent && (
          <button onClick={onReset} disabled={isProcessing}>
            Reset Form
          </button>
        )}
      </div>
      
      <p style={{ fontSize: '0.8rem', color: '#666' }}>
        Supported formats: Raw Text, .txt files, PDF documents.
      </p>
    </div>
  );
};