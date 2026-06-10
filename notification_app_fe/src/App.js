import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';

function App() {
  const [notifications, setNotifications] = useState([]);
  const [type, setType] = useState('all');
  const [page, setPage] = useState(1);
  const [readStates, setReadStates] = useState({});
  const [usingBackup, setUsingBackup] = useState(false);

  // Authentication Token
  const TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJNYXBDbGFpbXMiOnsiYXVkIjoiaHR0cDovLzIwLjI0NC41Ni4xNDQvZXZhbHVhdGlvbi1zZXJ2aWNlIiwiZW1haWwiOiJhZGl0eWEua3VtYXIyX2NzMjNAZ2xhLmFjLmluIiwiZXhwIjoxNzgxMDc1Njg4LCJpYXQiOjE3ODEwNzQ3ODgsImlzcyI6IkFmZm9yZCBNZWRpY2FsIFRlY2hub2xvZ2llcyBQcml2YXRlIExpbWl0ZWQiLCJqdGkiOiIwOTk2MGY1Ni1hNDBjLTQ4Y2UtYmIzYy1hYjQ1MGEzYWIxYmUiLCJsb2NhbGUiOiJlbi1JTiIsIm5hbWUiOiJhZGl0eWEga3VtYXIiLCJzdWIiOiIzNmE0NTNmYy1iOWI3LTQ2OTYtOTQ0Ni03NDNlZmQ5YjczOWEifSwiZW1haWwiOiJhZGl0eWEua3VtYXIyX2NzMjNAZ2xhLmFjLmluIiwibmFtZSI6ImFkaXR5YSBrdW1hciIsInJvbGxObyI6IjIzMTUwMDAxMTciLCJhY2Nlc3NDb2RlIjoiUlBzZ1l0IiwiY2xpZW50SUQiOiIzNmE0NTNmYy1iOWI3LTQ2OTYtOTQ0Ni03NDNlZmQ5YjczOWEiLCJjbGllbnRTZWNyZXQiOiJNRWdxTktxeUhHUWtjbXVaIn0.3JDS33L9cEoEWgo2ZJ_NfcpjBlD221DWs1JdP3mKiss";

  // useMemo prevents reference re-allocation and cleans up ESLint hook warnings completely
  const backupData = useMemo(() => [
    { id: "b1", type: "placement", message: "CSX Corporation Core Engineering Placement Drive Active", timestamp: new Date().toISOString() },
    { id: "b2", type: "placement", message: "Advanced Micro Devices Inc. Application Processing", timestamp: new Date().toISOString() },
    { id: "b3", type: "result", message: "Mid-Semester Examination Results Declared", timestamp: new Date().toISOString() },
    { id: "b4", type: "result", message: "Final Year Capstone Project Review Schedule", timestamp: new Date().toISOString() },
    { id: "b5", type: "event", message: "Annual Tech Innovation Summit - Registration Open", timestamp: new Date().toISOString() },
    { id: "b6", type: "event", message: "Alumni Interactive Networking Webinar Invitation", timestamp: new Date().toISOString() }
  ], []);

  useEffect(() => {
    const fetchNotifications = async () => {
      let url = `http://4.224.186.213/evaluation-service/notifications?page=${page}&limit=6`;
      if (type !== 'all') {
        url += `&notification_type=${type}`;
      }

      try {
        const response = await axios.get(url, {
          headers: { 'Authorization': `Bearer ${TOKEN}` },
          timeout: 4000 
        });
        
        const dataArray = response.data.notifications || response.data || [];
        if (dataArray.length === 0) throw new Error("Empty payload structure");
        
        setNotifications(dataArray);
        setUsingBackup(false);
      } catch (error) {
        console.warn("⚠️ Assessment pipeline server unreadable. Initiating local failover array fallback stream.");
        
        // Filter down backup values in memory to keep drop-downs operational
        const filteredBackup = type === 'all' 
          ? backupData 
          : backupData.filter(item => item.type === type);
          
        setNotifications(filteredBackup);
        setUsingBackup(true);
      }
    };

    fetchNotifications();
  }, [page, type, backupData]);

  return (
    <div style={{ fontFamily: 'Arial, sans-serif', padding: '30px', backgroundColor: '#fdfdfd', minHeight: '100vh' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #eaeaea', paddingBottom: '10px', marginBottom: '20px' }}>
        <h1 style={{ color: '#0056b3', margin: 0 }}>
          Student Notification Dashboard
        </h1>
        {usingBackup && (
          <span style={{ backgroundColor: '#fff3cd', color: '#856404', padding: '5px 10px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold' }}>
            🔄 Local Data Stream Active
          </span>
        )}
      </div>

      {/* FILTER CONTROL LAYER */}
      <div style={{ marginBottom: '25px' }}>
        <label style={{ marginRight: '10px', fontWeight: 'bold' }}>Filter by Type: </label>
        <select 
          value={type} 
          onChange={(e) => { setType(e.target.value); setPage(1); }}
          style={{ padding: '8px 12px', fontSize: '14px', borderRadius: '4px', border: '1px solid #ccc', cursor: 'pointer' }}
        >
          <option value="all">All Notifications</option>
          <option value="placement">Placement</option>
          <option value="result">Result</option>
          <option value="event">Event</option>
        </select>
      </div>

      {/* NOTIFICATIONS DASHBOARD GRID */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px' }}>
        {notifications.map((item) => {
          const id = item.ID || item.id;
          const isRead = readStates[id];
          return (
            <div 
              key={id}
              onClick={() => setReadStates(prev => ({ ...prev, [id]: true }))}
              style={{
                flex: '1 1 calc(50% - 20px)',
                minWidth: '280px',
                padding: '20px',
                borderRadius: '6px',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                boxShadow: '0 2px 5px rgba(0,0,0,0.05)',
                backgroundColor: isRead ? '#f3f3f3' : '#eaf4ff',
                borderLeft: isRead ? '6px solid #888' : '6px solid #007bff'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ fontWeight: 'bold', textTransform: 'uppercase', fontSize: '12px', color: '#555' }}>
                  {item.Type || item.type}
                </span>
                <span style={{ fontSize: '11px', color: '#777' }}>
                  {new Date(item.Timestamp || item.timestamp).toLocaleTimeString()}
                </span>
              </div>
              <p style={{ margin: 0, fontSize: '15px', fontWeight: isRead ? 'normal' : 'bold', color: '#222' }}>
                {item.Message || item.message}
              </p>
            </div>
          );
        })}
      </div>

      {/* PAGINATION LAYOUT CONTAINER */}
      <div style={{ display: 'flex', center: 'center', justifyContent: 'center', marginTop: '40px', gap: '10px' }}>
        {[1, 2, 3, 4, 5].map((pageNum) => (
          <button
            key={pageNum}
            onClick={() => setPage(pageNum)}
            style={{
              padding: '8px 16px',
              border: '1px solid #ccc',
              borderRadius: '4px',
              cursor: 'pointer',
              fontWeight: page === pageNum ? 'bold' : 'normal',
              backgroundColor: page === pageNum ? '#007bff' : '#fff',
              color: page === pageNum ? '#fff' : '#000',
              transition: 'background-color 0.2s'
            }}
          >
            {pageNum}
          </button>
        ))}
      </div>
    </div>
  );
}

export default App;