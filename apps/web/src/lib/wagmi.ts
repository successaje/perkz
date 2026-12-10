import { createConfig, http } from "wagmi";
import { base } from "wagmi/chains";
import { baseAccount, injected, walletConnect } from "wagmi/connectors";

const walletConnectId = process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID;

export const wagmiConfig = createConfig({
  chains: [base],
  ssr: true,
  connectors: [
    baseAccount({ appName: "Perkz" }),
    injected(),
    ...(walletConnectId
      ? [
          walletConnect({
            projectId: walletConnectId,
            showQrModal: true,
            metadata: {
              name: "Perkz",
              description: "Own the stock. Get the perks.",
              url: "https://perkz-delta.vercel.app",
              icons: [],
            },
          }),
        ]
      : []),
  ],
  transports: { [base.id]: http(process.env.NEXT_PUBLIC_BASE_RPC_URL || undefined) },
});

declare module "wagmi" {
  interface Register {
    config: typeof wagmiConfig;
  }
}
