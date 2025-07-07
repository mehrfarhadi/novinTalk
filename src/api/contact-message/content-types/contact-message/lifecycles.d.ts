declare module '*/lifecycles.js' {
  interface StrapiEvent {
    params: {
      data: any;
    };
    result: any;
  }

  interface LifecycleHandlers {
    beforeCreate?: (event: StrapiEvent) => void;
    afterCreate?: (event: StrapiEvent) => void;
    beforeUpdate?: (event: StrapiEvent) => void;
    afterUpdate?: (event: StrapiEvent) => void;
    beforeDelete?: (event: StrapiEvent) => void;
    afterDelete?: (event: StrapiEvent) => void;
  }

  const handlers: LifecycleHandlers;
  export = handlers;
} 