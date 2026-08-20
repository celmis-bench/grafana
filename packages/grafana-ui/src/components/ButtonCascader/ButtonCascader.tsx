import { css } from '@emotion/css';
import { type ButtonHTMLAttributes, type Ref } from 'react';

import { type GrafanaTheme2 } from '@grafana/data';

import { useStyles2 } from '../../themes/ThemeContext';
import { Button, type ButtonProps } from '../Button/Button';
import { HeadlessTreeSelect } from '../Cascader/TreeSelectImplementation';
import { type CascaderOption } from '../Cascader/types';
import { Icon } from '../Icon/Icon';

import { type ButtonCascaderProps, type CascaderFieldNames } from './types';

export type { ButtonCascaderProps, CascaderFieldNames } from './types';

function mapOptions(
  options: CascaderOption[],
  fieldNames: CascaderFieldNames<CascaderOption> = {}
): CascaderOption[] {
  const labelField = fieldNames.label ?? 'label';
  const valueField = fieldNames.value ?? 'value';
  const childrenField = fieldNames.children ?? 'children';

  return options.map((option) => {
    const source = option as unknown as Record<PropertyKey, unknown>;
    const children = source[childrenField] as CascaderOption[] | undefined;
    const mapped = {
      label: String(source[labelField] ?? ''),
      value: String(source[valueField] ?? ''),
      disabled: option.disabled,
      children: children ? mapOptions(children, fieldNames) : undefined,
    } as CascaderOption & { isLeaf?: boolean };

    if (source.isLeaf === false) {
      mapped.isLeaf = false;
    }

    return mapped;
  });
}

function publicOptions(options: CascaderOption[]): CascaderOption[] {
  return options.map(({ label, value }) => ({ label, value }));
}

/**
 * https://developers.grafana.com/ui/latest/index.html?path=/docs/inputs-buttoncascader--docs
 */
export const ButtonCascader = ({
  options,
  children,
  icon,
  disabled,
  value,
  fieldNames,
  loadData,
  onChange,
  onPopupVisibleChange,
  className,
  variant,
  buttonProps,
  hideDownIcon,
}: ButtonCascaderProps) => {
  const styles = useStyles2(getStyles);
  const mappedOptions = mapOptions(options, fieldNames);

  return (
    <HeadlessTreeSelect
      options={mappedOptions}
      valuePath={value}
      onSelect={() => {}}
      onChangePath={(values, selectedOptions) => onChange?.(values, publicOptions(selectedOptions))}
      loadData={(selectedOptions) => loadData?.(publicOptions(selectedOptions))}
      onOpenChange={onPopupVisibleChange}
      className={className}
      disabled={disabled}
      renderTrigger={(triggerProps) => {
        const { onClick, ref, ...rest } = triggerProps;
        return (
          <Button
            icon={icon}
            disabled={disabled}
            variant={variant}
            {...(buttonProps ?? {})}
            {...(rest as ButtonHTMLAttributes<HTMLButtonElement> & ButtonProps)}
            ref={ref as Ref<HTMLButtonElement>}
            onClick={(event) => {
              buttonProps?.onClick?.(event);
              if (!event.defaultPrevented) {
                onClick?.(event);
              }
            }}
          >
            {children}
            {!hideDownIcon && <Icon name="angle-down" className={styles.icon} />}
          </Button>
        );
      }}
    />
  );
};

ButtonCascader.displayName = 'ButtonCascader';

const getStyles = (theme: GrafanaTheme2) => ({
  icon: css({
    margin: theme.spacing(0, 0, 0, 0.5),
  }),
});
