package org.reactnative.maskedview;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;

import com.facebook.react.module.annotations.ReactModule;
import com.facebook.react.uimanager.ThemedReactContext;
import com.facebook.react.uimanager.annotations.ReactProp;
import com.facebook.react.views.view.ReactViewManager;

/**
 * Extends ReactViewManager so that RNCMaskedView takes every View prop
 * (borders, overflow, pointerEvents...) on both architectures. Props are
 * set through the @ReactProp setters, so no codegen delegate is needed.
 */
@ReactModule(name = RNCMaskedViewManager.REACT_CLASS)
public class RNCMaskedViewManager extends ReactViewManager {
  public static final String REACT_CLASS = "RNCMaskedView";

  @NonNull
  @Override
  public String getName() {
    return REACT_CLASS;
  }

  @NonNull
  @Override
  public RNCMaskedView createViewInstance(@NonNull ThemedReactContext themedReactContext) {
    return new RNCMaskedView(themedReactContext);
  }

  @ReactProp(name = "androidRenderingMode")
  public void setAndroidRenderingMode(RNCMaskedView view, @Nullable String renderingMode) {
    view.setRenderingMode(renderingMode != null ? renderingMode : "hardware");
  }
}
