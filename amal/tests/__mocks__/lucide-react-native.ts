import React from 'react';
import { View } from 'react-native';

const IconProxy = new Proxy(
  {},
  {
    get: (_target, prop) => {
      if (prop === '__esModule') return true;
      return (props: Record<string, unknown>) =>
        React.createElement(View, { testID: `icon-${String(prop)}`, ...props });
    },
  }
);

export default IconProxy;
export const ExternalLink = (props: Record<string, unknown>) =>
  React.createElement(View, { testID: 'icon-ExternalLink', ...props });
export const ShieldCheck = (props: Record<string, unknown>) =>
  React.createElement(View, { testID: 'icon-ShieldCheck', ...props });
