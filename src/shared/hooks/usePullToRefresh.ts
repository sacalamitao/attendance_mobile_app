import React from "react";

type RefreshTask = Promise<unknown> | void;

export function usePullToRefresh(onRefreshTask: () => RefreshTask) {
  const [refreshing, setRefreshing] = React.useState(false);

  const onRefresh = React.useCallback(() => {
    setRefreshing(true);

    try {
      Promise.resolve(onRefreshTask()).finally(() => {
        setRefreshing(false);
      });
    } catch {
      setRefreshing(false);
    }
  }, [onRefreshTask]);

  return { refreshing, onRefresh };
}
