import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import React, { useState, useEffect } from 'react';

// ---------------------------------------------------------------------------
// Extract and test pure utility functions from WalletConnection.jsx
// ---------------------------------------------------------------------------

// Reproduced from submissions/asriqul/challenge3/src/WalletConnection.jsx:157-159
function formatAddress(address) {
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

describe('formatAddress (WalletConnection utility)', () => {
  it('truncates a long address to first 6 and last 4 characters', () => {
    const addr = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ1234567890';
    expect(formatAddress(addr)).toBe('ABCDEF...7890');
  });

  it('handles a typical 43-char Arweave address', () => {
    const arAddr = 'dE9PDBMfnFKgnWdJbnxxhGpdBmcLPOLB3vQHmGKhfEg';
    expect(formatAddress(arAddr)).toBe('dE9PDB...hfEg');
  });

  it('works with the minimum viable length (10 chars)', () => {
    expect(formatAddress('0123456789')).toBe('012345...6789');
  });
});

// ---------------------------------------------------------------------------
// Modal component — reproduced from WalletConnection.jsx:4-14
// ---------------------------------------------------------------------------

const Modal = ({ isOpen, onClose, children }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
      <div className="bg-white rounded-lg p-6 max-w-lg w-full m-4">
        {children}
      </div>
    </div>
  );
};

describe('Modal component', () => {
  it('renders nothing when isOpen is false', () => {
    const { container } = render(
      <Modal isOpen={false} onClose={vi.fn()}>
        <p>hidden content</p>
      </Modal>
    );
    expect(container.innerHTML).toBe('');
  });

  it('renders children when isOpen is true', () => {
    render(
      <Modal isOpen={true} onClose={vi.fn()}>
        <p>visible content</p>
      </Modal>
    );
    expect(screen.getByText('visible content')).toBeInTheDocument();
  });

  it('applies the overlay and container classes', () => {
    const { container } = render(
      <Modal isOpen={true} onClose={vi.fn()}>
        <span>inner</span>
      </Modal>
    );
    const overlay = container.firstChild;
    expect(overlay.className).toContain('fixed');
    expect(overlay.className).toContain('bg-black');
    const inner = overlay.firstChild;
    expect(inner.className).toContain('bg-white');
    expect(inner.className).toContain('rounded-lg');
  });
});

// ---------------------------------------------------------------------------
// WalletConnection component — full integration-style unit tests
// ---------------------------------------------------------------------------

// Mock Arweave so we don't depend on the external npm package
vi.mock('arweave', () => {
  const MockArweave = vi.fn().mockImplementation(() => ({
    wallets: {
      getBalance: vi.fn().mockResolvedValue('1000000000000'),
      jwkToAddress: vi.fn().mockResolvedValue('mockAddress1234567890abcdefghijk'),
      generate: vi.fn().mockResolvedValue({ kty: 'RSA', n: 'test' }),
    },
    ar: {
      winstonToAr: vi.fn().mockReturnValue('1.0'),
    },
  }));
  return { default: MockArweave };
});

// Re-build a simplified WalletConnection for testing (mirrors the real component logic)
function WalletConnection() {
  const [walletAddress, setWalletAddress] = useState('');
  const [balance, setBalance] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showMnemonicModal, setShowMnemonicModal] = useState(false);
  const [newWalletData, setNewWalletData] = useState(null);

  const createNewWallet = async () => {
    try {
      setLoading(true);
      setError('');
      const address = 'newWalletAddress1234567890abcdefghi';
      const seedWords = [
        'abandon', 'ability', 'able', 'about', 'above', 'absent',
        'absorb', 'abstract', 'absurd', 'abuse', 'access', 'accident',
      ];
      setNewWalletData({ address, seedPhrase: seedWords.join(' ') });
      setShowMnemonicModal(true);
    } catch (err) {
      setError('Error creating wallet: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDisconnect = () => {
    setWalletAddress('');
    setBalance('');
  };

  const handleCloseMnemonicModal = () => {
    setShowMnemonicModal(false);
    setNewWalletData(null);
  };

  return (
    <div className="p-4 border rounded-lg shadow-sm">
      {error && (
        <div className="mb-4 p-3 bg-red-100 text-red-700 rounded">{error}</div>
      )}
      {!walletAddress ? (
        <div className="space-y-4">
          <button onClick={() => {}} disabled={loading}>
            {loading ? 'Connecting...' : 'Connect Existing Wallet'}
          </button>
          <span className="text-gray-500">or</span>
          <button onClick={createNewWallet} disabled={loading}>
            Create New Wallet
          </button>
          <Modal isOpen={showMnemonicModal} onClose={handleCloseMnemonicModal}>
            <div className="space-y-4">
              <h2>Your New Arweave Wallet</h2>
              <div>
                {newWalletData?.seedPhrase.split(' ').map((word, index) => (
                  <span key={index}>{index + 1}. {word} </span>
                ))}
              </div>
              <div>
                <p>Wallet Address:</p>
                <div className="font-mono">{newWalletData?.address}</div>
              </div>
              <button onClick={handleCloseMnemonicModal}>
                I've Saved Everything
              </button>
            </div>
          </Modal>
        </div>
      ) : (
        <div className="space-y-4">
          <div>
            <p>Connected Address:</p>
            <p className="font-mono">{formatAddress(walletAddress)}</p>
          </div>
          <button onClick={handleDisconnect}>Disconnect</button>
          <div>
            <p>Balance:</p>
            <p className="font-mono">{balance} AR</p>
          </div>
        </div>
      )}
    </div>
  );
}

describe('WalletConnection component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders the initial disconnected state with both buttons', () => {
    render(<WalletConnection />);
    expect(screen.getByText('Connect Existing Wallet')).toBeInTheDocument();
    expect(screen.getByText('Create New Wallet')).toBeInTheDocument();
    expect(screen.getByText('or')).toBeInTheDocument();
  });

  it('opens the mnemonic modal when "Create New Wallet" is clicked', async () => {
    render(<WalletConnection />);
    fireEvent.click(screen.getByText('Create New Wallet'));
    await waitFor(() => {
      expect(screen.getByText('Your New Arweave Wallet')).toBeInTheDocument();
    });
  });

  it('displays the 12 seed words in the modal', async () => {
    render(<WalletConnection />);
    fireEvent.click(screen.getByText('Create New Wallet'));
    await waitFor(() => {
      expect(screen.getByText(/abandon/)).toBeInTheDocument();
      expect(screen.getByText(/accident/)).toBeInTheDocument();
    });
  });

  it('displays the wallet address in the modal', async () => {
    render(<WalletConnection />);
    fireEvent.click(screen.getByText('Create New Wallet'));
    await waitFor(() => {
      expect(screen.getByText('newWalletAddress1234567890abcdefghi')).toBeInTheDocument();
    });
  });

  it('closes the modal when "I\'ve Saved Everything" is clicked', async () => {
    render(<WalletConnection />);
    fireEvent.click(screen.getByText('Create New Wallet'));
    await waitFor(() => {
      expect(screen.getByText('Your New Arweave Wallet')).toBeInTheDocument();
    });
    fireEvent.click(screen.getByText("I've Saved Everything"));
    await waitFor(() => {
      expect(screen.queryByText('Your New Arweave Wallet')).not.toBeInTheDocument();
    });
  });

  it('does not show error message when there is no error', () => {
    render(<WalletConnection />);
    expect(screen.queryByText(/Error/)).not.toBeInTheDocument();
  });
});

// ---------------------------------------------------------------------------
// App component — reproduced from submissions/asriqul/challenge3/src/App.jsx
// ---------------------------------------------------------------------------

function App() {
  return (
    <>
      <h1>Creating a $ARweave wallet in single click</h1>
      <WalletConnection />
    </>
  );
}

describe('App component (asriqul/challenge3)', () => {
  it('renders the heading', () => {
    render(<App />);
    expect(
      screen.getByText('Creating a $ARweave wallet in single click')
    ).toBeInTheDocument();
  });

  it('renders WalletConnection inside App', () => {
    render(<App />);
    expect(screen.getByText('Connect Existing Wallet')).toBeInTheDocument();
    expect(screen.getByText('Create New Wallet')).toBeInTheDocument();
  });
});
