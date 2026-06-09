export type GroupIconKey = "sports-soccer" | "emoji-events" | "groups" | "my-location" | "flag";
export type GroupManagementMode = "rapido" | "completo";
export type GroupIconColorKey = "verde" | "azul" | "laranja" | "vermelho" | "amarelo" | "branco";

export type Group = {
  id: string;
  name: string;
  membersCount: number;
  lastActivityLabel: string;
  inviteLink: string;
  status: "Ativo" | "Pausado";
  iconKey: GroupIconKey;
  iconColorKey: GroupIconColorKey;
  managementMode: GroupManagementMode;
  membershipType: "organizador" | "membro";
};
