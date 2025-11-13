import React from "react";
import {
  View as DefaultView,
  ViewProps as DefaultViewProps,
} from "react-native";

type Props = DefaultViewProps;

export function View({ className, ...props }: Props) {
  return (
    <DefaultView
      className={`
        bg-white dark:bg-black 
        ${className || ""}
      `}
      {...props}
    />
  );
}
