import { useRef } from "react";
import { useCallback, useEffect } from "react";

/**
 * @name useEventListener 监听自定义事件
 * @param eventName 自定义事件的name
 * @param callBack 监听回调
 * @description 支持事件自动卸载
 */
export default function useEventListener<
  T = undefined,
  R extends EventListener = EventListener,
>(eventName: string, callBack: (e: CustomEvent<T>) => void) {
  const ref = useRef<typeof callBack | undefined>(undefined);

  ref.current = callBack;

  const bindCallBack = useCallback(
    (e: CustomEvent<T>) => ref.current?.(e),
    [ref],
  );

  useEffect(() => {
    document.addEventListener(eventName, bindCallBack as R);
    return () => {
      document.removeEventListener(eventName, bindCallBack as R);
    };
  }, [bindCallBack]);
}
