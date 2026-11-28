import { Modal, StyleSheet, View, type ModalProps } from 'react-native';
import { useAntiSlopReducedMotion } from '@/hooks/useAntiSlopReducedMotion';

export function AppModal({ children, animationType = 'fade', ...props }: ModalProps & {
  onRequestClose: NonNullable<ModalProps['onRequestClose']>;
}) {
  const reducedMotion = useAntiSlopReducedMotion();

  return (
    <Modal {...props} animationType={reducedMotion ? 'none' : animationType}>
      <View accessibilityViewIsModal style={styles.dialog}>
        {children}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({ dialog: { flex: 1 } });
