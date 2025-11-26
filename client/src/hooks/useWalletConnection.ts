import { useState, useEffect } from "react";
import { ethers } from "ethers";
import { useToast } from "./use-toast";

export interface WalletState {
  isConnected: boolean;
  address: string | null;
  balance: string | null;
  chainId: number | null;
  isConnecting: boolean;
  error: string | null;
}

export function useWalletConnection() {
  const [wallet, setWallet] = useState<WalletState>({
    isConnected: false,
    address: null,
    balance: null,
    chainId: null,
    isConnecting: false,
    error: null,
  });
  const { toast } = useToast();

  // Check if MetaMask is installed
  const isMetaMaskInstalled = () => {
    return typeof window !== "undefined" && !!(window as any).ethereum;
  };

  // Connect wallet
  const connectWallet = async () => {
    if (!isMetaMaskInstalled()) {
      const error = "MetaMask is not installed. Please install it to continue.";
      setWallet((prev) => ({ ...prev, error }));
      toast({ title: "Error", description: error, variant: "destructive" });
      return false;
    }

    setWallet((prev) => ({ ...prev, isConnecting: true, error: null }));

    try {
      const provider = new ethers.BrowserProvider((window as any).ethereum);
      const signer = await provider.getSigner();
      const address = await signer.getAddress();
      const balance = await provider.getBalance(address);
      const network = await provider.getNetwork();

      setWallet({
        isConnected: true,
        address,
        balance: ethers.formatEther(balance),
        chainId: Number(network.chainId),
        isConnecting: false,
        error: null,
      });

      toast({ title: "Success", description: "Wallet connected successfully!" });
      return true;
    } catch (err: any) {
      const error = err?.message || "Failed to connect wallet";
      setWallet((prev) => ({ ...prev, isConnecting: false, error }));
      toast({ title: "Error", description: error, variant: "destructive" });
      return false;
    }
  };

  // Disconnect wallet
  const disconnectWallet = () => {
    setWallet({
      isConnected: false,
      address: null,
      balance: null,
      chainId: null,
      isConnecting: false,
      error: null,
    });
    toast({ title: "Disconnected", description: "Wallet disconnected" });
  };

  // Switch network
  const switchToSepolia = async () => {
    if (!isMetaMaskInstalled()) return false;

    try {
      await (window as any).ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: "0xaa36a7" }], // Sepolia chainId
      });
      toast({ title: "Success", description: "Switched to Sepolia network" });
      return true;
    } catch (err: any) {
      if (err.code === 4902) {
        // Network not added, add it
        try {
          await (window as any).ethereum.request({
            method: "wallet_addEthereumChain",
            params: [
              {
                chainId: "0xaa36a7",
                chainName: "Sepolia",
                rpcUrls: ["https://sepolia.infura.io/v3/YOUR-KEY"],
                nativeCurrency: { name: "ETH", symbol: "ETH", decimals: 18 },
                blockExplorerUrls: ["https://sepolia.etherscan.io"],
              },
            ],
          });
          toast({ title: "Success", description: "Sepolia network added and switched" });
          return true;
        } catch (addErr) {
          toast({ title: "Error", description: "Failed to add Sepolia network", variant: "destructive" });
          return false;
        }
      }
      toast({ title: "Error", description: "Failed to switch network", variant: "destructive" });
      return false;
    }
  };

  // Listen for wallet changes
  useEffect(() => {
    if (!isMetaMaskInstalled()) return;

    const handleAccountChange = (accounts: string[]) => {
      if (accounts.length === 0) {
        disconnectWallet();
      } else {
        connectWallet();
      }
    };

    const handleChainChange = () => {
      connectWallet();
    };

    const ethereum = (window as any).ethereum;
    ethereum.on("accountsChanged", handleAccountChange);
    ethereum.on("chainChanged", handleChainChange);

    return () => {
      ethereum.removeListener("accountsChanged", handleAccountChange);
      ethereum.removeListener("chainChanged", handleChainChange);
    };
  }, []);

  return {
    ...wallet,
    connectWallet,
    disconnectWallet,
    switchToSepolia,
    isMetaMaskInstalled,
  };
}
