  export const getRetryDelay = (
    retryCount: number,
  ): number => {

    return Math.pow(
      2,
      retryCount,
    ) * 1000;
  };