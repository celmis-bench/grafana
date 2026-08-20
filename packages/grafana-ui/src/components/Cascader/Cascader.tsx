import { memo } from 'react';

import { HeadlessCascader } from './Cascader2';
import { type CascaderProps } from './types';

export type { CascaderOption, CascaderProps } from './types';

/**
 * The cascader component is a searchable tree selector for hierarchical options.
 *
 * https://developers.grafana.com/ui/latest/index.html?path=/docs/inputs-cascader--docs
 */
export const Cascader = memo((props: CascaderProps) => {
  return <HeadlessCascader {...props} changeOnSelect={props.changeOnSelect ?? true} />;
});

Cascader.displayName = 'Cascader';
