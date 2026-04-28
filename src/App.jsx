import { useState } from 'react';
import './index.css';

// Users for simulation
const USERS = ['Alice', 'Bob', 'Charlie'];

function App() {
  const [currentUser, setCurrentUser] = useState(USERS[0]);
  const [items, setItems] = useState([]);
  const [toasts, setToasts] = useState([]);

  // --- Toast Utilities ---
  const showToast = (message, type = 'success') => {
    const id = Date.now().toString();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  };

  // --- Add New Item ---
  const [newItemName, setNewItemName] = useState('');
  const [newItemPortions, setNewItemPortions] = useState(100);

  const handleAddItem = (e) => {
    e.preventDefault();
    if (!newItemName.trim() || newItemPortions <= 0) {
      showToast('Please enter a valid name and portions > 0', 'error');
      return;
    }

    // SCENARIO 3: Identical items are distinguished by unique IDs
    const newItem = {
      id: crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(),
      name: newItemName.trim(),
      owner: currentUser,
      totalPortions: Number(newItemPortions),
      portionsRemaining: Number(newItemPortions),
      approvals: []
    };

    setItems([newItem, ...items]);
    setNewItemName('');
    showToast(`Added ${newItem.name}`);
  };

  // --- Request Portion ---
  const handleRequestPortion = (itemId, requestedAmount) => {
    const amount = Number(requestedAmount);
    if (amount <= 0) return;

    setItems((prevItems) => prevItems.map(item => {
      if (item.id !== itemId) return item;

      // Calculate how many portions are actually available (not claimed/pending/approved)
      // Pending and approved portions are reserved, so they reduce available amount
      const reservedPortions = item.approvals
        .filter(app => app.status === 'pending' || app.status === 'approved')
        .reduce((sum, app) => sum + app.portions, 0);

      const available = item.portionsRemaining - reservedPortions;

      // SCENARIO 1: Prevent double allocation. 
      // If someone requests the final 25%, the available check prevents the next person from overlapping.
      if (amount > available) {
        showToast(`Not enough available! Only ${available} left.`, 'error');
        return item; // Do not modify
      }

      const newApproval = {
        id: crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(),
        requester: currentUser,
        portions: amount,
        status: 'pending',
        createdAt: new Date().toISOString()
      };

      showToast(`Requested ${amount} portions of ${item.name}`);
      return { ...item, approvals: [...item.approvals, newApproval] };
    }));
  };

  // --- Approve Request ---
  const handleApprove = (itemId, approvalId) => {
    setItems((prev) => prev.map(item => {
      if (item.id !== itemId || item.owner !== currentUser) return item;
      return {
        ...item,
        approvals: item.approvals.map(app =>
          app.id === approvalId ? { ...app, status: 'approved' } : app
        )
      };
    }));
    showToast('Request approved!');
  };

  // --- Consume Approved Portion ---
  const handleConsume = (itemId, approvalId) => {
    setItems((prev) => prev.map(item => {
      if (item.id !== itemId) return item;

      const approval = item.approvals.find(a => a.id === approvalId);
      if (!approval || approval.requester !== currentUser || approval.status !== 'approved') return item;

      return {
        ...item,
        portionsRemaining: item.portionsRemaining - approval.portions,
        approvals: item.approvals.map(app =>
          app.id === approvalId ? { ...app, status: 'claimed' } : app
        )
      };
    }));
    showToast('Consumed portion successfully');
  };

  // --- SCENARIO 2: Expire / Discard Old Approvals ---
  const handleExpire = (itemId, approvalId) => {
    setItems((prev) => prev.map(item => {
      if (item.id !== itemId || item.owner !== currentUser) return item;
      return {
        ...item,
        approvals: item.approvals.map(app =>
          app.id === approvalId ? { ...app, status: 'expired' } : app
        )
      };
    }));
    showToast('Approval expired. Portions represent back to available.');
  };

  // --- SCENARIO 4: Correct Inventory ---
  const handleCorrectInventory = (itemId, newAmountRaw) => {
    const newAmount = Number(newAmountRaw);
    if (newAmount < 0) return;

    setItems((prev) => prev.map(item => {
      if (item.id !== itemId || item.owner !== currentUser) return item;

      // Calculate active reservations to ensure we don't drop total below what is reserved?
      // Actually, if the food is gone, owner might need to force it to 0, which also invalidates pending/approved.
      // We'll let them forcefully change remaining, and auto-expire anything that is now invalid.
      let newApprovals = [...item.approvals];
      if (newAmount === 0) {
        newApprovals = newApprovals.map(a =>
          (a.status === 'pending' || a.status === 'approved') ? { ...a, status: 'expired' } : a
        );
      }

      showToast(`Inventory corrected to ${newAmount}`);
      return { ...item, portionsRemaining: newAmount, approvals: newApprovals };
    }));
  };

  // --- Delete Item completely ---
  const handleDeleteItem = (itemId) => {
    setItems(prev => prev.filter(item => item.id !== itemId));
    showToast('Item removed');
  };


  return (
    <div className="app-container">
      <header>
        <div>
          <h1>FridgePolice</h1>
          <p style={{ color: 'var(--text-secondary)', margin: '0.5rem 0 0 0' }}>Stop roomie food drama before it starts.</p>
        </div>
        <div className="user-selector">
          <label style={{ marginRight: '0.5rem', color: 'var(--text-secondary)' }}>Acting as:</label>
          <select value={currentUser} onChange={(e) => setCurrentUser(e.target.value)}>
            {USERS.map(u => <option key={u} value={u}>{u}</option>)}
          </select>
        </div>
      </header>

      <div className="glass-panel add-food-form">
        <div className="form-group" style={{ flex: 1 }}>
          <label>Food Item Name</label>
          <input
            type="text"
            placeholder="e.g., Ketchup Bottle, Pizza"
            value={newItemName}
            onChange={(e) => setNewItemName(e.target.value)}
          />
        </div>
        <div className="form-group" style={{ width: '150px' }}>
          <label>Total Portions (%)</label>
          <input
            type="number"
            placeholder="100"
            value={newItemPortions}
            onChange={(e) => setNewItemPortions(e.target.value)}
          />
        </div>
        <button onClick={handleAddItem}>Add to Fridge</button>
      </div>

      <div className="grid">
        {items.length === 0 && (
          <div className="empty-state" style={{ gridColumn: '1 / -1' }}>
            <h3>The fridge is empty!</h3>
            <p>Add some groceries to get started tracking.</p>
          </div>
        )}

        {items.map(item => {
          const reservedPortions = item.approvals
            .filter(app => app.status === 'pending' || app.status === 'approved')
            .reduce((sum, app) => sum + app.portions, 0);
          const available = item.portionsRemaining - reservedPortions;
          const pct = Math.max(0, Math.min(100, (item.portionsRemaining / item.totalPortions) * 100));

          return (
            <div key={item.id} className="glass-panel food-item">
              <div className="food-header">
                <div>
                  <h3 className="food-title">{item.name}</h3>
                  <div className="food-meta">
                    <span>Owner: {item.owner}</span>
                    <span style={{ opacity: 0.5 }}>ID: {item.id.slice(0, 8)}...</span>
                  </div>
                </div>
                <span className="badge">{item.portionsRemaining} / {item.totalPortions} left</span>
              </div>

              <div className="progress-container" title={`${available} available without request`}>
                <div className="progress-bar" style={{ width: `${pct}%`, background: pct < 20 ? 'var(--danger)' : 'var(--primary)' }}></div>
              </div>

              {/* Actions based on user role */}
              <div className="actions">
                {item.owner !== currentUser && available > 0 && (
                  <form className="action-row" onSubmit={(e) => {
                    e.preventDefault();
                    handleRequestPortion(item.id, e.target.elements.amount.value);
                    e.target.reset();
                  }}>
                    <input type="number" name="amount" placeholder={`Max ${available}`} max={available} required />
                    <button type="submit">Request</button>
                  </form>
                )}

                {item.owner === currentUser && (
                  <form className="action-row" onSubmit={(e) => {
                    e.preventDefault();
                    handleCorrectInventory(item.id, e.target.elements.newAmount.value);
                  }}>
                    <input type="number" name="newAmount" placeholder="New Amt" required />
                    <button type="submit" className="warn">Correct Inv</button>
                  </form>
                )}

                {item.owner === currentUser && (
                  <button className="danger" style={{ width: '100%' }} onClick={() => handleDeleteItem(item.id)}>Throw Away Completely</button>
                )}
              </div>

              {/* Approvals List */}
              {item.approvals.length > 0 && (
                <div className="approvals-list">
                  <span style={{ fontSize: '0.75rem', fontWeight: '600', color: 'var(--text-secondary)' }}>REQUESTS & APPROVALS</span>
                  {item.approvals.map(app => (
                    <div key={app.id} className="approval-item">
                      <div className="approval-info">
                        <span>{app.requester} <span style={{ opacity: 0.5 }}>requested</span> {app.portions}</span>
                        <span className={`approval-status status-${app.status}`}>{app.status}</span>
                      </div>

                      <div className="approval-actions">
                        {/* Owner actions */}
                        {item.owner === currentUser && app.status === 'pending' && (
                          <button className="success" onClick={() => handleApprove(item.id, app.id)}>Approve</button>
                        )}
                        {item.owner === currentUser && app.status === 'approved' && (
                          <button className="warn" onClick={() => handleExpire(item.id, app.id)}>Expire</button>
                        )}

                        {/* Requester actions */}
                        {app.requester === currentUser && app.status === 'approved' && (
                          <button className="success" onClick={() => handleConsume(item.id, app.id)}>Consume</button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="toast-container">
        {toasts.map(t => (
          <div key={t.id} className={`toast ${t.type}`}>
            {t.message}
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;
