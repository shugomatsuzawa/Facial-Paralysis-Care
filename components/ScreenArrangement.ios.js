import { Platform, View, useWindowDimensions } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrangementView, Host, RNHostView } from '@expo/ui/swift-ui';
import { arrangementViewStyle, frame } from '@expo/ui/swift-ui/modifiers';

const modifiers = [
  arrangementViewStyle('split', { axes: 'horizontal' }),
  frame({ maxWidth: Infinity, maxHeight: Infinity }),
];

export function useScreenArrangement() {
  const { width, height } = useWindowDimensions();
  const { left, right } = useSafeAreaInsets();
  const [major, minor] = String(Platform.Version).split('.').map(Number);
  const supportsArrangement = major > 27 || (major === 27 && minor >= 1);
  // カレンダーと操作欄にそれぞれ約320ポイントの幅を確保する。
  return supportsArrangement && width > height && width - left - right >= 640;
}

export default function ScreenArrangement({ primary, secondary, backgroundColor }) {
  return (
    <SafeAreaView edges={['left', 'right', 'bottom']} style={{ flex: 1, backgroundColor }}>
      <Host style={{ flex: 1 }}>
        <ArrangementView modifiers={modifiers}>
          <ArrangementView.Primary>
            <RNHostView>{primary}</RNHostView>
          </ArrangementView.Primary>
          <ArrangementView.Secondary>
            <RNHostView>
              {/* SwiftUIの端数調整は外枠で受け、ScrollViewと中身の幅をReact Native側で揃える。 */}
              <View style={{ flex: 1 }} collapsable={false}>
                {secondary}
              </View>
            </RNHostView>
          </ArrangementView.Secondary>
        </ArrangementView>
      </Host>
    </SafeAreaView>
  );
}
