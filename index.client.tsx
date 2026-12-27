import type { PluginClientContext } from "@getpaseo/plugin/client";
import { messages } from "./client/i18n";
import { registerSidebarShortcuts } from "./client/shortcuts";
import { SidebarPlusView } from "./client/sidebar-view";

export default function contribute(client: PluginClientContext) {
  const stopView = client.addSidebarView({
    id: "sidebar-plus",
    title: messages.message("view.title"),
    description: messages.message("view.description"),
    Component: SidebarPlusView,
  });
  const stopShortcuts = registerSidebarShortcuts(client);
  return () => {
    stopShortcuts();
    void stopView();
  };
}
