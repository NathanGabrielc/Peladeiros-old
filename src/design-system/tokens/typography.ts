export const typography = {
  display: {
    fontSize: 40,
    lineHeight: 44,
    fontWeight: "900",
  },
  title: {
    fontSize: 30,
    lineHeight: 34,
    fontWeight: "800",
  },
  subtitle: {
    fontSize: 20,
    lineHeight: 25,
    fontWeight: "700",
  },
  body: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: "500",
  },
  caption: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: "500",
  },
  label: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: "700",
    letterSpacing: 1,
  },
} as const;

export const fontFamilies = {
  regular: "Epilogue_400Regular",
  medium: "Epilogue_500Medium",
  semibold: "Epilogue_600SemiBold",
  bold: "Epilogue_700Bold",
  extrabold: "Epilogue_800ExtraBold",
  black: "Epilogue_900Black",
  regularItalic: "Epilogue_400Regular_Italic",
  mediumItalic: "Epilogue_500Medium_Italic",
  semiboldItalic: "Epilogue_600SemiBold_Italic",
  boldItalic: "Epilogue_700Bold_Italic",
  extraboldItalic: "Epilogue_800ExtraBold_Italic",
  blackItalic: "Epilogue_900Black_Italic",
} as const;
