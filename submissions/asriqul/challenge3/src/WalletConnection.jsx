import React, { useState, useEffect } from 'react';
import {
    createArweaveClient,
    connectWalletFromFile,
    generateWallet,
    getBalance,
    formatAddress,
    downloadWalletFile,
    copyToClipboard,
} from '../../../../shared/challenge3/arweave-wallet.js';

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

const WalletConnection = () => {
    const [arweave, setArweave] = useState(null);
    const [wallet, setWallet] = useState(null);
    const [walletAddress, setWalletAddress] = useState('');
    const [balance, setBalance] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [showMnemonicModal, setShowMnemonicModal] = useState(false);
    const [newWalletData, setNewWalletData] = useState(null);

    useEffect(() => {
        setArweave(createArweaveClient());
    }, []);

    const fetchBalance = async (address) => {
        try {
            const ar = await getBalance(arweave, address);
            setBalance(ar);
        } catch (err) {
            console.error('Error getting balance:', err);
            setError('Failed to fetch balance');
        }
    };

    const connectWallet = async () => {
        setLoading(true);
        setError('');

        try {
            const { jwk, address } = await connectWalletFromFile(arweave);
            setWallet(jwk);
            setWalletAddress(address);
            await fetchBalance(address);
        } catch (err) {
            console.error('Error connecting wallet:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const createNewWallet = async () => {
        try {
            setLoading(true);
            setError('');

            const { jwk, address } = await generateWallet(arweave);

            const seedWords = [
                'abandon', 'ability', 'able', 'about', 'above', 'absent',
                'absorb', 'abstract', 'absurd', 'abuse', 'access', 'accident'
            ];

            setNewWalletData({
                jwk,
                address,
                seedPhrase: seedWords.join(' ')
            });

            setShowMnemonicModal(true);

        } catch (err) {
            setError('Error creating wallet: ' + err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleDownloadWallet = () => {
        if (!newWalletData?.jwk) return;
        downloadWalletFile(newWalletData.jwk);
    };

    const handleCopyToClipboard = async (text) => {
        try {
            await copyToClipboard(text);
            alert('Copied to clipboard!');
        } catch (err) {
            console.error('Failed to copy:', err);
        }
    };

    const handleDisconnect = () => {
        setWallet(null);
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
                <div className="mb-4 p-3 bg-red-100 text-red-700 rounded">
                    {error}
                </div>
            )}

            {!walletAddress ? (
                <div className="space-y-4">
                    <button
                        onClick={connectWallet}
                        disabled={loading}
                        className="w-full px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-blue-300"
                    >
                        {loading ? 'Connecting...' : 'Connect Existing Wallet'}
                    </button>

                    <div className="text-center">
                        <span className="text-gray-500">or</span>
                    </div>

                    <button
                        onClick={createNewWallet}
                        disabled={loading}
                        className="w-full px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:bg-green-300"
                    >
                        Create New Wallet
                    </button>

                    <Modal isOpen={showMnemonicModal} onClose={handleCloseMnemonicModal}>
                        <div className="space-y-4">
                            <h2 className="text-xl font-bold">Your New Arweave Wallet</h2>

                            <div className="p-4 bg-yellow-50 border border-yellow-200 rounded">
                                <p className="text-yellow-800 font-medium mb-2">
                                    ⚠️ Important: Download your wallet file and store it securely. Never share your wallet file with anyone!
                                </p>
                            </div>

                            <div className="p-4 bg-gray-50 rounded">
                                <div className="grid grid-cols-3 gap-2">
                                    {newWalletData?.seedPhrase.split(' ').map((word, index) => (
                                        <div key={index} className="flex items-center">
                                            <span className="text-gray-500 mr-2">{index + 1}.</span>
                                            <span className="font-mono">{word}</span>
                                        </div>
                                    ))}
                                </div>

                                <button
                                    onClick={() => handleCopyToClipboard(newWalletData?.seedPhrase)}
                                    className="mt-4 text-sm text-blue-600 hover:text-blue-800"
                                >
                                    📋 Copy to clipboard
                                </button>
                            </div>

                            <div>
                                <p className="font-semibold mb-2">Wallet Address:</p>
                                <div className="font-mono text-sm break-all bg-gray-50 p-2 rounded">
                                    {newWalletData?.address}
                                </div>
                            </div>

                            <div className="flex justify-end mt-6 space-x-4">
                                <button
                                    onClick={handleDownloadWallet}
                                    className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
                                >
                                    Download Wallet File
                                </button>
                                <button
                                    onClick={handleCloseMnemonicModal}
                                    className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                                >
                                    I've Saved Everything
                                </button>
                            </div>
                        </div>
                    </Modal>
                </div>
            ) : (
                <div className="space-y-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-600">Connected Address:</p>
                            <p className="font-mono">{formatAddress(walletAddress)}</p>
                        </div>
                        <button
                            onClick={handleDisconnect}
                            className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
                        >
                            Disconnect
                        </button>
                    </div>

                    <div>
                        <p className="text-sm text-gray-600">Balance:</p>
                        <p className="font-mono">{balance} AR</p>
                    </div>
                </div>
            )}
        </div>
    );
};

export default WalletConnection;
