import { defineConfig } from "@pandacss/dev";

export default defineConfig({
  preflight: true,
  include: ["./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  exclude: [],
  outdir: "styled-system",
  conditions: {
    dark: ".dark &"
  },
  theme: {
    extend: {
      tokens: {
        colors: {
          white: { value: "#FFFFFF" },
          black: { value: "#191919" },
          gray50: { value: "#F7F7F5" },
          gray100: { value: "#F1F1EF" },
          gray150: { value: "#EFEFEE" },
          gray200: { value: "#E9E9E7" },
          gray300: { value: "#DEDEDC" },
          gray495: { value: "#9B9B99" },
          gray500: { value: "#9B9A97" },
          gray600: { value: "#787774" },
          gray650: { value: "#6F6F6D" },
          gray775: { value: "#3F3F3F" },
          gray800: { value: "#37352F" },
          gray850: { value: "#2F2F2F" },
          gray875: { value: "#2A2A2A" },
          gray900: { value: "#242424" },
          gray925: { value: "#202020" },
          blue600: { value: "#3F6478" },
          blue400: { value: "#8FB4C7" },
          tagGrayBgLight: { value: "#F1F1EF" },
          tagGrayTextLight: { value: "#5F5E5B" },
          tagGrayBgDark: { value: "#2F2F2F" },
          tagGrayTextDark: { value: "#D3D3D1" },
          tagBlueBgLight: { value: "#E3E8EA" },
          tagBlueTextLight: { value: "#48606D" },
          tagBlueBgDark: { value: "#27333A" },
          tagBlueTextDark: { value: "#A9C1CD" },
          tagGreenBgLight: { value: "#E9EBDB" },
          tagGreenTextLight: { value: "#5A6534" },
          tagGreenBgDark: { value: "#303520" },
          tagGreenTextDark: { value: "#C3CD99" },
          tagYellowBgLight: { value: "#FBEBC4" },
          tagYellowTextLight: { value: "#7D5600" },
          tagYellowBgDark: { value: "#463613" },
          tagYellowTextDark: { value: "#F0CD7C" },
          tagRedBgLight: { value: "#F5E3DA" },
          tagRedTextLight: { value: "#9C4A2F" },
          tagRedBgDark: { value: "#45291F" },
          tagRedTextDark: { value: "#E9AE95" }
        },
        fonts: {
          body: {
            value:
              "'Pretendard Variable', 'Apple SD Gothic Neo', 'Malgun Gothic', system-ui, sans-serif"
          }
        },
        durations: {
          fast: { value: "0.15s" },
          normal: { value: "0.2s" }
        },
        easings: {
          standard: { value: "ease" }
        },
        sizes: {
          touchTarget: { value: "44px" },
          sidebarCollapsed: { value: "72px" },
          sidebarExpanded: { value: "248px" },
          container: { value: "1280px" }
        },
        spacing: {
          safeTop: { value: "env(safe-area-inset-top)" },
          safeRight: { value: "env(safe-area-inset-right)" },
          safeBottom: { value: "env(safe-area-inset-bottom)" },
          safeLeft: { value: "env(safe-area-inset-left)" }
        },
        radii: {
          input: { value: "8px" },
          button: { value: "8px" },
          card: { value: "12px" },
          cardSm: { value: "10px" },
          cardLg: { value: "14px" },
          pill: { value: "999px" }
        },
        shadows: {
          popover: { value: "0 8px 24px rgba(0, 0, 0, 0.08)" }
        }
      },
      semanticTokens: {
        colors: {
          bg: { value: { base: "{colors.white}", _dark: "{colors.black}" } },
          bgSidebar: { value: { base: "{colors.gray50}", _dark: "{colors.gray925}" } },
          bgElevated: { value: { base: "{colors.white}", _dark: "{colors.black}" } },
          surface: { value: { base: "{colors.gray100}", _dark: "{colors.gray900}" } },
          border: { value: { base: "{colors.gray200}", _dark: "{colors.gray850}" } },
          borderStrong: { value: { base: "{colors.gray300}", _dark: "{colors.gray775}" } },
          text: { value: { base: "{colors.gray800}", _dark: "{colors.gray200}" } },
          textMuted: { value: { base: "{colors.gray600}", _dark: "{colors.gray495}" } },
          textFaint: { value: { base: "{colors.gray500}", _dark: "{colors.gray650}" } },
          dangerText: { value: { base: "#B0432B", _dark: "#EE8B6F" } },
          primary: { value: { base: "{colors.black}", _dark: "{colors.gray200}" } },
          primaryText: { value: { base: "{colors.white}", _dark: "{colors.black}" } },
          activeBg: { value: { base: "{colors.gray150}", _dark: "{colors.gray875}" } },
          activeText: { value: { base: "{colors.black}", _dark: "{colors.white}" } },
          // 북마크와 고른 날짜를 알아보게 하는 진한 노란색
          highlight: { value: { base: "#E5A000", _dark: "#F5B82E" } },
          link: { value: { base: "{colors.blue600}", _dark: "{colors.blue400}" } },
          tagGray: {
            bg: { value: { base: "{colors.tagGrayBgLight}", _dark: "{colors.tagGrayBgDark}" } },
            text: { value: { base: "{colors.tagGrayTextLight}", _dark: "{colors.tagGrayTextDark}" } }
          },
          tagBlue: {
            bg: { value: { base: "{colors.tagBlueBgLight}", _dark: "{colors.tagBlueBgDark}" } },
            text: { value: { base: "{colors.tagBlueTextLight}", _dark: "{colors.tagBlueTextDark}" } }
          },
          tagGreen: {
            bg: { value: { base: "{colors.tagGreenBgLight}", _dark: "{colors.tagGreenBgDark}" } },
            text: { value: { base: "{colors.tagGreenTextLight}", _dark: "{colors.tagGreenTextDark}" } }
          },
          tagYellow: {
            bg: { value: { base: "{colors.tagYellowBgLight}", _dark: "{colors.tagYellowBgDark}" } },
            text: { value: { base: "{colors.tagYellowTextLight}", _dark: "{colors.tagYellowTextDark}" } }
          },
          tagRed: {
            bg: { value: { base: "{colors.tagRedBgLight}", _dark: "{colors.tagRedBgDark}" } },
            text: { value: { base: "{colors.tagRedTextLight}", _dark: "{colors.tagRedTextDark}" } }
          }
        }
      },
      textStyles: {
        xs: { value: { fontSize: "12px", lineHeight: "1.5", fontWeight: "400" } },
        sm: { value: { fontSize: "14px", lineHeight: "1.5", fontWeight: "400" } },
        md: { value: { fontSize: "16px", lineHeight: "1.5", fontWeight: "400" } },
        lg: { value: { fontSize: "18px", lineHeight: "1.3", fontWeight: "500" } },
        xl: { value: { fontSize: "20px", lineHeight: "1.3", fontWeight: "700" } },
        "2xl": { value: { fontSize: "24px", lineHeight: "1.25", fontWeight: "700" } },
        "3xl": { value: { fontSize: "30px", lineHeight: "1.25", fontWeight: "800" } },
        "4xl": { value: { fontSize: "36px", lineHeight: "1.25", fontWeight: "800" } }
      },
    },
    breakpoints: {
      xs: "360px",
      md: "768px",
      xl: "1280px"
    }
  }
});
