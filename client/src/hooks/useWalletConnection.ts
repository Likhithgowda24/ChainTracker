import { useState, useEffect, useCallback } from "react";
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
  const isMetaMaskInstalled = useCallback(() => {
    if (typeof window === "undefined") return false;
    return !!(window as any).ethereum;
  }, []);

  // Connect wallet
  const connectWallet = useCallback(async () => {
    if (!isMetaMaskInstalled()) {
      const error = "MetaMask is not installed. Please install it to continue.";
      setWallet((prev) => ({ ...prev, error }));
      toast({ title: "Error", description: error, variant: "destructive" });
      return false;
    }

    setWallet((prev) => ({ ...prev, isConnecting: true, error: null }));

    try {
      const ethereum = (window as any).ethereum;
      
      // Request account access
      const accounts = await ethereum.request({ method: "eth_requestAccounts" });
      const address = accounts[0];

      // Get balance (simple fetch, no provider needed yet)
      const balanceHex = await ethereum.request({
        method: "eth_getBalance",
        params: [address, "latest"],
      });
      const balanceWei = BigInt(balanceHex);
      const balanceEth = (Number(balanceWei) / 1e18).toFixed(4);

      // Get chain ID
      const chainIdHex = await ethereum.request({ method: "eth_chainId" });
      const chainId = parseInt(chainIdHex, 16);

      setWallet({
        isConnected: true,
        address,
        balance: balanceEth,
        chainId,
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
  }, [isMetaMaskInstalled, toast]);

  // Disconnect wallet
  const disconnectWallet = useCallback(() => {
    setWallet({
      isConnected: false,
      address: null,
      balance: null,
      chainId: null,
      isConnecting: false,
      error: null,
    });
    toast({ title: "Disconnected", description: "Wallet disconnected" });
  }, [toast]);

  // Switch network
  const switchToSepolia = useCallback(async () => {
    if (!isMetaMaskInstalled()) return false;

    try {
      const ethereum = (window as any).ethereum;
      await ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: "0xaa36a7" }], // Sepolia chainId
      });
      toast({ title: "Success", description: "Switched to Sepolia network" });
      return true;
    } catch (err: any) {
      if (err.code === 4902) {
        try {
          const ethereum = (window as any).ethereum;
          await ethereum.request({
            method: "wallet_addEthereumChain",
            params: [
              {
                chainId: "0xaa36a7",
                chainName: "Sepolia",
                rpcUrls: ["https://sepolia.infura.io/v3/"],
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
  }, [isMetaMaskInstalled, toast]);

  // Listen for wallet changes
  useEffect(() => {
    if (!isMetaMaskInstalled()) return;

    const ethereum = (window as any).ethereum;
    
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

    if (ethereum) {
      ethereum.on("accountsChanged", handleAccountChange);
      ethereum.on("chainChanged", handleChainChange);

      return () => {
        ethereum.removeListener("accountsChanged", handleAccountChange);
        ethereum.removeListener("chainChanged", handleChainChange);
      };
    }
  }, [isMetaMaskInstalled, connectWallet, disconnectWallet]);

  return {
    ...wallet,
    connectWallet,
    disconnectWallet,
    switchToSepolia,
    isMetaMaskInstalled,
  };
}
