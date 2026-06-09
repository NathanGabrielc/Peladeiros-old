import { Avatar } from "@/components/ui/Avatar";

type JogadorAvatarProps = {
  name: string;
  size?: number;
  accentColor?: string;
};

export function JogadorAvatar(props: JogadorAvatarProps) {
  return <Avatar {...props} />;
}
