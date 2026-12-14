import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ConfigProvider, theme } from 'antd'
import { ThemeProvider, useTheme } from './context/ThemeContext.jsx'
import 'bootstrap/dist/css/bootstrap.min.css'
import './index.css'
import App from './App.jsx'
import ErrorBoundary from './components/ErrorBoundary.jsx'

function ThemedApp() {
  const { isDark } = useTheme();
  return (
    <ConfigProvider
      theme={{
        algorithm: isDark ? theme.darkAlgorithm : theme.defaultAlgorithm,
        // Hex values only: antd derives hover/active/placeholder shades from these, which fails on CSS var() strings.
        token: {
          colorPrimary: '#4F46E5',
          colorInfo: '#4F46E5',
          borderRadius: 8,
          borderRadiusLG: 14,
          fontFamily: "'Inter', system-ui, -apple-system, sans-serif",
          ...(isDark
            ? {
                colorBgLayout: '#070B18', colorBgContainer: '#111827', colorBgElevated: '#172033',
                colorText: '#F1F5F9', colorTextHeading: '#F1F5F9', colorTextSecondary: '#A3B1C6',
                colorTextTertiary: '#8A99AF', colorTextQuaternary: '#7C8BA1', colorTextPlaceholder: '#8A99AF',
                colorTextDescription: '#A3B1C6', colorTextLabel: '#CBD5E1',
                colorBorder: '#475569', colorBorderSecondary: '#334155', colorSplit: '#1E293B',
                colorLink: '#A5B4FC', colorLinkHover: '#C7D2FE', colorPrimaryText: '#A5B4FC', colorPrimaryTextHover: '#C7D2FE',
                colorError: '#F87171', colorErrorText: '#FCA5A5', colorWarningText: '#FCD34D', colorSuccessText: '#6EE7B7',
                controlOutline: 'rgba(165, 180, 252, 0.35)',
              }
            : {
                colorBgLayout: '#F8FAFC', colorBgContainer: '#FFFFFF', colorBgElevated: '#FFFFFF',
                colorText: '#0B1120', colorTextHeading: '#0B1120', colorTextSecondary: '#475569',
                colorTextTertiary: '#5B6B80', colorTextQuaternary: '#64748B', colorTextPlaceholder: '#64748B',
                colorTextDescription: '#475569', colorTextLabel: '#334155',
                colorBorder: '#A9B6C8', colorBorderSecondary: '#BFCAD8', colorSplit: '#E2E8F0',
                colorLink: '#4338CA', colorLinkHover: '#3730A3', colorPrimaryText: '#4338CA', colorPrimaryTextHover: '#3730A3',
                colorError: '#DC2626', colorErrorText: '#B91C1C', colorWarningText: '#92400E', colorSuccessText: '#065F46',
                controlOutline: 'rgba(79, 70, 229, 0.25)',
              }),
        },
        components: {
          Menu: isDark
            ? {
                itemBg: 'transparent',
                subMenuItemBg: 'transparent',
                itemColor: '#E2E8F0',
                itemHoverColor: '#FFFFFF',
                itemHoverBg: '#172033',
                itemSelectedColor: '#FFFFFF',
                itemSelectedBg: '#4F46E5',
                activeBarBorderWidth: 0,
              }
            : {
                itemBg: 'transparent',
                subMenuItemBg: 'transparent',
                itemColor: '#1E293B',
                itemHoverColor: '#0B1120',
                itemHoverBg: '#E2E8F0',
                itemSelectedColor: '#FFFFFF',
                itemSelectedBg: '#4F46E5',
                activeBarBorderWidth: 0,
              },
          Card: { headerFontSize: 16 },
          Typography: { titleMarginBottom: 0 },
        },
      }}
    >
      <App />
    </ConfigProvider>
  );
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary>
      <ThemeProvider>
        <ThemedApp />
      </ThemeProvider>
    </ErrorBoundary>
  </StrictMode>,
)
