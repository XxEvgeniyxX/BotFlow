import { ReactNode, useEffect, useState } from "react";
import Select from "react-select";

interface Option {
  label: string;
  value: number;
}
interface Props {
  option?: Option[], 
  defaultLabel?: ReactNode,
  onChange: (value: number) => unknown;
  style?: {[key: string]: any}
  className?: string
  zIndexPortal?: string | number
  noOptionMessage?: string
}

export const UISelect = ({ 
  option,
  defaultLabel, 
  onChange, 
  style, 
  className, 
  noOptionMessage,
  zIndexPortal 
}: Props) => {
  const [selected, setSelected] = useState<Option | undefined>(
    option?.find((element) => element.label === defaultLabel)
  );
  console.log(zIndexPortal)
  
  const customStyles = {
    control: (base: any, state: any) => ({
      ...base,
      borderRadius: '12px',
      padding: '2px 4px',
      border: '2px solid rgb(225, 225, 225)',
      backgroundColor: 'white',
      minHeight: '48px',
      transition: 'all 0.2s ease',
      cursor: 'pointer',
      boxShadow: 'none',
      caretColor: "transparent",
      ...(state.menuIsOpen  && {
        borderColor: 'var(--primary-blue) !important',
        boxShadow: 'var(--input-focus-shadow)',
        cursor: "default",
      }),
      '&:hover': {
        borderColor: state.menuIsOpen || 'var(--color-button-border3)',
      }
    }),
    menu: (base: any) => ({
      ...base,
      borderRadius: '12px',
      marginTop: '4px',
      border: '1px solid rgb(225, 225, 225)',
      boxShadow: '0 8px 24px rgba(0, 0, 0, 0.1)',
      overflow: 'hidden',
      ...style,
    }),
    menuPortal: (base: any) => ({ ...base, zIndex: zIndexPortal  }),
    option: (base: any, state: any) => ({
      ...base,
      padding: '12px 16px',
      fontSize: 'var(--input-font-size)',
      transition: 'background 0.15s ease',
      cursor: 'pointer',
      backgroundColor: state.isSelected ? 'rgba(47, 112, 241, 0.08)' : 'transparent',
      color: state.isSelected ? 'var(--primary-blue)' : 'var(--text-primary)',
      fontWeight: state.isSelected ? 500 : 400,
      '&:hover': {
        backgroundColor: state.isSelected ? 'rgba(47, 112, 241, 0.08)' : 'rgb(245, 248, 255)',
      }
    }),
    placeholder: (base: any) => ({
      ...base,
      color: 'rgb(170, 170, 170)',
      fontSize: 'var(--input-font-size)',
    }),
    singleValue: (base: any) => ({
      ...base,
      fontSize: 'var(--input-font-size)',
      color: 'var(--text-primary)',
    }),
    indicatorSeparator: (base: any) => ({
      ...base,
      backgroundColor: 'rgb(225, 225, 225)',
      margin: '8px 0',
    }),
    dropdownIndicator: (base: any) => ({
      ...base,
      color: 'var(--color-button-border3)',
      padding: '8px',
      '&:hover': {
        color: 'var(--primary-blue)',
      }
    }),
  };
  useEffect(() => setSelected(option?.find((element) => element.label === defaultLabel)), [option])

  return (
    <div className={`${className || ''}`}>
      <Select
        options={option}
        value={selected}
        onChange={(option) => {
          setSelected(option || undefined);
          if(option) onChange(option.value);
        }}
        placeholder={defaultLabel}
        classNamePrefix="react-select"
        menuPortalTarget={document.body}
        menuPosition="fixed"
        isSearchable={false}
        noOptionsMessage={() => noOptionMessage || 'no Data'}
        
        styles={{ ...customStyles }}
      />
    </div>
  );
};