import { useState, useCallback } from "react";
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

  const connectWallet = useCallback(async () => {
    if (typeof window === "undefined" || !(window as any).ethereum) {
      toast({ title: "Error", description: "MetaMask not installed", variant: "destructive" });
      return false;
    }

    setWallet((prev) => ({ ...prev, isConnecting: true, error: null }));

    try {
      const ethereum = (window as any).ethereum;
      const accounts = await ethereum.request({ method: "eth_requestAccounts" });
      const address = accounts[0];

      const balanceHex = await ethereum.request({
        method: "eth_getBalance",
        params: [address, "latest"],
      });
      const balanceEth = (Number(BigInt(balanceHex)) / 1e18).toFixed(4);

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

      toast({ title: "Success", description: "Wallet connected!" });
      return true;
    } catch (err: any) {
      const error = err?.message || "Failed to connect";
      setWallet((prev) => ({ ...prev, isConnecting: false, error }));
      toast({ title: "Error", description: error, variant: "destructive" });
      return false;
    }
  }, [toast]);

  const disconnectWallet = useCallback(() => {
    setWallet({
      isConnected: false,
      address: null,
      balance: null,
      chainId: null,
      isConnecting: false,
      error: null,
    });
  }, []);

  const switchToSepolia = useCallback(async () => {
    if (typeof window === "undefined" || !(window as any).ethereum) return false;

    try {
      await (window as any).ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: "0xaa36a7" }],
      });
      toast({ title: "Success", description: "Switched to Sepolia" });
      return true;
    } catch (err: any) {
      if (err.code === 4902) {
        try {
          await (window as any).ethereum.request({
            method: "wallet_addEthereumChain",
            params: [{
              chainId: "0xaa36a7",
              chainName: "Sepolia",
              rpcUrls: ["https://sepolia.infura.io/v3/"],
              nativeCurrency: { name: "ETH", symbol: "ETH", decimals: 18 },
              blockExplorerUrls: ["https://sepolia.etherscan.io"],
            }],
          });
          toast({ title: "Success", description: "Sepolia added and switched" });
          return true;
        } catch {
          return false;
        }
      }
      return false;
    }
  }, [toast]);

  return {
    ...wallet,
    connectWallet,
    disconnectWallet,
    switchToSepolia,
  };
}
