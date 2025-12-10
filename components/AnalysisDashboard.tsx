import React from 'react';
import { AgentDecision } from '../types';

interface AnalysisDashboardProps {
  decision: AgentDecision;
}

export const AnalysisDashboard: React.FC<AnalysisDashboardProps> = ({ decision }) => {
  const { extractedFields, missingFields, recommendedRoute, reasoning } = decision;

  return (
    <div>
      <div className="decision-box">
        <h3>Recommended Action</h3>
        <div style={{ fontSize: '2em', fontWeight: 'bold' }}>
          {recommendedRoute}
        </div>
        <p><strong>Reasoning:</strong> {reasoning}</p>
      </div>

      <div className="card">
        <h3>Extracted Policy & Incident Data</h3>
        <table>
          <tbody>
            <tr>
              <th>Policy Number</th>
              <td>{extractedFields.policy.policyNumber || 'N/A'}</td>
            </tr>
            <tr>
              <th>Incident Date</th>
              <td>{extractedFields.incident.date || 'N/A'}</td>
            </tr>
            <tr>
              <th>Location</th>
              <td>{extractedFields.incident.location || 'N/A'}</td>
            </tr>
            <tr>
              <th>Description</th>
              <td>{extractedFields.incident.description || 'N/A'}</td>
            </tr>
             <tr>
              <th>Asset Type</th>
              <td>{extractedFields.asset.assetType || 'N/A'}</td>
            </tr>
            <tr>
              <th>Est. Damage</th>
              <td>
                {extractedFields.asset.estimatedDamage 
                  ? `$${extractedFields.asset.estimatedDamage.toLocaleString()}` 
                  : extractedFields.initialEstimateAmount 
                    ? `$${extractedFields.initialEstimateAmount.toLocaleString()}` 
                    : 'N/A'}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="card">
        <h3>Validation Status</h3>
        
        {missingFields.length > 0 ? (
          <div>
            <p className="missing-field"><strong>Missing Mandatory Fields:</strong></p>
            <ul>
              {missingFields.map((field, i) => (
                <li key={i} className="missing-field">{field}</li>
              ))}
            </ul>
          </div>
        ) : (
          <p style={{ color: 'green' }}>✓ All mandatory fields present.</p>
        )}
      </div>

      <div className="card">
        <h3>Involved Parties</h3>
        {extractedFields.parties.length > 0 ? (
          <ul>
            {extractedFields.parties.map((party, idx) => (
              <li key={idx} style={{ marginBottom: '10px' }}>
                <strong>{party.name || 'Unknown'}</strong> 
                <span style={{ marginLeft: '10px', color: '#666' }}>({party.role})</span>
              </li>
            ))}
          </ul>
        ) : (
          <p>No parties identified.</p>
        )}
      </div>
    </div>
  );
};