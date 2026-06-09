import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { ComponentProps } from "react";

export type AppIconName = ComponentProps<typeof MaterialIcons>["name"];
export type IconProps = Omit<ComponentProps<typeof MaterialIcons>, "name"> & { name: AppIconName };

export function Icon(props: IconProps) {
  return <MaterialIcons {...props} />;
}

export const AppIcon = Icon;
