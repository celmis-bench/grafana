import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { mockComboboxRect } from '../../test-utils/mockDom';

import { Cascader2 } from './Cascader2';

const options = [
  {
    label: 'First',
    value: '1',
    items: [
      { label: 'Second', value: '2' },
      { label: 'Third', value: '3' },
    ],
  },
  { label: 'Standalone', value: '4' },
];

describe('Cascader2', () => {
  beforeAll(() => {
    mockComboboxRect();
  });

  it('expands nested options and selects leaves', async () => {
    const onSelect = jest.fn();
    render(<Cascader2 options={options} onSelect={onSelect} />);

    await userEvent.click(screen.getByRole('combobox'));

    expect(screen.queryByRole('treeitem', { name: 'Second' })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('treeitem', { name: 'First' }));
    await userEvent.click(screen.getByRole('treeitem', { name: 'Second' }));

    expect(onSelect).toHaveBeenCalledWith('2');
    expect(screen.getByDisplayValue('Second')).toBeInTheDocument();
  });

  it('collapses an expanded branch', async () => {
    render(<Cascader2 options={options} onSelect={jest.fn()} />);

    await userEvent.click(screen.getByRole('combobox'));
    await userEvent.click(screen.getByRole('treeitem', { name: 'First' }));
    expect(screen.getByRole('treeitem', { name: 'Second' })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('treeitem', { name: 'First' }));
    expect(screen.queryByRole('treeitem', { name: 'Second' })).not.toBeInTheDocument();
  });

  it('displays the full path when requested', () => {
    render(
      <Cascader2
        options={options}
        initialValue="2"
        displayAllSelectedLevels
        separator="-"
        onSelect={jest.fn()}
      />
    );

    expect(screen.getByDisplayValue('First-Second')).toBeInTheDocument();
  });

  it('formats the custom-value description', async () => {
    render(
      <Cascader2
        options={options}
        allowCustomValue
        formatCreateLabel={(value) => `Custom unit: ${value}`}
        onSelect={jest.fn()}
      />
    );

    await userEvent.type(screen.getByRole('combobox'), 'custom');

    expect(await screen.findByRole('treeitem', { name: 'custom' })).toBeInTheDocument();
    expect(screen.getByText('Custom unit: custom')).toBeInTheDocument();
  });
});
