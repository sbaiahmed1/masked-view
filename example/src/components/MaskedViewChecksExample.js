import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Button,
  Easing,
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import MaskedView from '@react-native-masked-view/masked-view';

// One screen with a case per behaviour that changed with the Fabric
// component: run it with the old and the new architecture and compare.

const Section = ({ title, children }) => (
  <View style={styles.section}>
    <Text style={styles.sectionTitle}>{title}</Text>
    {children}
  </View>
);

const TextMask = ({ label }) => (
  <View style={styles.textMask}>
    <Text style={styles.textMaskLabel}>{label}</Text>
  </View>
);

// #248: a MaskedView inside a <Text> crashed on iOS with the new architecture.
const InlineInText = () => (
  <Text testID="inline-text" style={styles.paragraph}>
    Prefix{' '}
    <MaskedView maskElement={<Text style={styles.inlineMask}>inline</Text>}>
      <View style={styles.inlineFill}>
        <Text style={[styles.inlineMask, styles.hidden]}>inline</Text>
      </View>
    </MaskedView>{' '}
    suffix
  </Text>
);

// The view's own background and border radius. The mask applies to them on
// Android (both architectures) and with the Fabric component on iOS; the old
// iOS view does not draw its background at all.
const BackgroundAndRadius = () => (
  <MaskedView
    testID="background-radius"
    style={styles.backgroundRadius}
    maskElement={<TextMask label="BG" />}
  >
    <View style={styles.halfRed} />
  </MaskedView>
);

const COLORS = ['#e63946', '#2a9d8f', '#264653', '#f4a261'];

// Content children added, removed and reordered under a fixed mask.
const DynamicChildren = () => {
  const [items, setItems] = useState([0, 1, 2]);
  return (
    <>
      <MaskedView
        testID="dynamic-children"
        style={styles.box}
        maskElement={<TextMask label="KIDS" />}
      >
        <View style={styles.row}>
          {items.map(i => (
            <View
              key={i}
              testID={`child-${i}`}
              style={[styles.stripe, { backgroundColor: COLORS[i % 4] }]}
            />
          ))}
        </View>
      </MaskedView>
      <View style={styles.buttons}>
        <Button
          title="Add"
          onPress={() => setItems(xs => [...xs, Math.max(-1, ...xs) + 1])}
        />
        <Button title="Remove" onPress={() => setItems(xs => xs.slice(1))} />
        <Button
          title="Reverse"
          onPress={() => setItems(xs => [...xs].reverse())}
        />
      </View>
      <Text testID="dynamic-children-state">{items.join(',')}</Text>
    </>
  );
};

// The mask element itself is replaced.
const SwapMask = () => {
  const [round, setRound] = useState(false);
  return (
    <>
      <MaskedView
        testID="swap-mask"
        style={styles.box}
        maskElement={
          round ? (
            <View key="round" style={styles.circleMask} />
          ) : (
            <TextMask key="text" label="SWAP" />
          )
        }
      >
        <View style={styles.fillBlue} />
      </MaskedView>
      <Button
        title={round ? 'Use text mask' : 'Use circle mask'}
        onPress={() => setRound(r => !r)}
      />
    </>
  );
};

// #259: a MaskedView updated every frame over a deep subtree.
const AnimatedOverDeepTree = () => {
  const opacity = useRef(new Animated.Value(1)).current;
  const [frames, setFrames] = useState(0);
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.3,
          duration: 600,
          easing: Easing.linear,
          useNativeDriver: false,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 600,
          easing: Easing.linear,
          useNativeDriver: false,
        }),
      ]),
    );
    loop.start();
    const id = setInterval(() => setFrames(f => f + 1), 16);
    return () => {
      loop.stop();
      clearInterval(id);
    };
  }, [opacity]);

  let deep = <View style={styles.fillGreen} />;
  for (let i = 0; i < 40; i++) {
    deep = (
      <View collapsable={false} style={styles.fill}>
        {deep}
      </View>
    );
  }
  return (
    <>
      <Animated.View style={[styles.box, { opacity }]}>
        <MaskedView
          testID="animated-deep"
          style={styles.fill}
          androidRenderingMode="software"
          accessibilityHint={String(frames)}
          maskElement={<TextMask label="DEEP" />}
        >
          {deep}
        </MaskedView>
      </Animated.View>
      <Text>JS re-renders: {frames}</Text>
    </>
  );
};

// Masked rows in a list, to exercise view recycling.
const ROWS = Array.from({ length: 60 }, (_, i) => i);
const RecycledRows = () => (
  <FlatList
    testID="recycled-rows"
    nestedScrollEnabled
    style={styles.list}
    data={ROWS}
    keyExtractor={i => String(i)}
    renderItem={({ item }) => (
      <MaskedView
        style={styles.rowItem}
        maskElement={<TextMask label={`ROW ${item}`} />}
      >
        <View style={[styles.fill, { backgroundColor: COLORS[item % 4] }]} />
      </MaskedView>
    )}
  />
);

const MaskedViewChecksExample = () => (
  <ScrollView contentContainerStyle={styles.container}>
    <Section title="Inside <Text> (#248)">
      <InlineInText />
    </Section>
    <Section title="Background and border radius">
      <BackgroundAndRadius />
    </Section>
    <Section title="Children added, removed, reordered">
      <DynamicChildren />
    </Section>
    <Section title="Mask element replaced">
      <SwapMask />
    </Section>
    <Section title="Updated every frame, deep subtree (#259)">
      <AnimatedOverDeepTree />
    </Section>
    <Section title="Recycled rows">
      <RecycledRows />
    </Section>
  </ScrollView>
);

const styles = StyleSheet.create({
  container: { padding: 16, paddingTop: 60 },
  section: { marginBottom: 24 },
  sectionTitle: { fontSize: 16, fontWeight: '600', marginBottom: 8 },
  paragraph: { fontSize: 24 },
  inlineMask: { fontSize: 24, fontWeight: 'bold' },
  inlineFill: { backgroundColor: '#8354ff' },
  hidden: { opacity: 0 },
  textMask: {
    alignItems: 'center',
    backgroundColor: 'transparent',
    flex: 1,
    justifyContent: 'center',
  },
  textMaskLabel: { color: 'black', fontSize: 48, fontWeight: 'bold' },
  backgroundRadius: {
    backgroundColor: '#1d3557',
    borderRadius: 24,
    height: 100,
  },
  halfRed: { backgroundColor: '#e63946', height: '100%', width: '50%' },
  box: { height: 100 },
  row: { flex: 1, flexDirection: 'row' },
  stripe: { flex: 1 },
  buttons: { flexDirection: 'row', justifyContent: 'space-around' },
  circleMask: {
    alignSelf: 'center',
    backgroundColor: 'black',
    borderRadius: 50,
    height: 100,
    width: 100,
  },
  fill: { flex: 1 },
  fillBlue: { backgroundColor: '#457b9d', flex: 1 },
  fillGreen: { backgroundColor: '#2a9d8f', flex: 1 },
  list: { height: 300 },
  rowItem: { height: 60 },
});

export default MaskedViewChecksExample;
