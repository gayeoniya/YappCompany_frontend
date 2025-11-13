import React from "react";
import {
  Text as DefaultText,
  TextProps as DefaultTextProps,
} from "react-native";

type Props = DefaultTextProps;

export function Text({ className, ...props }: Props) {
  return (
    <DefaultText
      className={`
        text-black dark:text-white 
        ${className || ""}
      `}
      {...props}
    />
  );
}
