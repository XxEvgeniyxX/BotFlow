import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';

import { AccountCard, AccountCardProps } from '@/components/Chapters/Accounts/AccountCard';
import { useAccounts } from '@/contexts';
import { useModal, useTelegramAccount } from '@/hooks';
import { ClientTypes as CT } from '@/Types/ClientTypes';

import { createMockUseModal, createMockUseTelegramAccount, MockUseModal, MockUseTelegramAccount } from './mockHooks';

vi.mock('@/components', () => ({
  ModalDelete: ({ text, onDelete, onClose }: any) => (
    <div data-testid="modal-delete">
      <span>{text}</span>
      <button
          onClick={() => { onDelete(); onClose(); }}
          data-testid="modal-delete-deleteBtn"
      >
          Удалить
      </button>
      <button onClick={onClose} data-testid="modal-delete-closeBtn">
          Закрыть
      </button>
    </div>
  ),
}));
vi.mock('@/hooks', () => ({
  useModal: vi.fn(),
  useTelegramAccount: vi.fn(),
}));
vi.mock('@/contexts', () => ({
  useAccounts: vi.fn(),
}));
vi.mock('@/components/ui/__index', () => ({
  Card_model1: ({ children }: any) => <div data-testid="card">{children}</div>,
  DeleteButton: ({ onClick }: any) => (
    <button data-testid="delete-btn" onClick={onClick}>Удалить</button>
  ),
  LogInOutButton: ({ type, disabled, onClick }: any) => (
    <button
      data-testid={`${type}-btn`}
      disabled={disabled}
      onClick={onClick}
    >
      {type === 'login' ? 'Войти' : 'Выйти'}
    </button>
  ),
  RefreshButton: ({ onClick }: any) => (
    <button data-testid="refresh-btn" onClick={onClick}>Обновить</button>
  ),
  Tooltip: ({ children, text }: any) => (
    <div data-testid="tooltip" title={text || ''}>
      {children}
    </div>
  ),
}));
vi.mock('@ant-design/icons/LoadingOutlined', () => ({
  default: () => <span data-testid="loading-icon">⏳</span>,
}));

// тестовые данные
const mockAccount: CT.AccountData = {
  id: 23423542,
  apiId: 12345,
  apiHash: 'hjhg3h4g53k34k5j3j4535kj',
  session: 'hgkj2h34hg5t3jgvjhb23kj4kj4uj342j53h453jhv324gfv2',
  botId: 3242342,
  userInfo: { firstName: 'Evgeniy' },
};
const defaultProps: AccountCardProps = {
  account: mockAccount,
  serverSideStatus: 'ONLINE',
  reauthAccount: vi.fn(),
};

// мок контекста
type MockUseAccounts = {
    accounts: undefined,
    isLoading: false,
    error: undefined,
    getAccounts: () => Promise<void>,
    deleteAccount: (accountId: number) => Promise<void>,
};
function createDefaultUseAccounts(): ReturnType<typeof useAccounts> {
  return {
    accounts: undefined,
    isLoading: false,
    error: undefined,
    getAccounts: vi.fn() as () => Promise<void>,
    deleteAccount: vi.fn() as (accountId: number) => Promise<void>,
  };
}


interface RenderAccountCardOptions {
  props?: Partial<AccountCardProps>;
  mockUseModal?: Partial<MockUseModal>;
  mockUseTelegramAccount?: Partial<MockUseTelegramAccount>;
  mockUseAccounts?: Partial<MockUseAccounts>;
}

function renderAccountCard(options: RenderAccountCardOptions = {}) {
  const props = { ...defaultProps, ...options.props }
  const mockUseAccounts = { ...createDefaultUseAccounts(), ...options.mockUseAccounts }
  const mockUseModal = { ...createMockUseModal(), ...options.mockUseModal }
  const mockUseTelegramAccount = { ...createMockUseTelegramAccount(), ...options.mockUseTelegramAccount }

  vi.mocked(useModal).mockReturnValue(mockUseModal);
  vi.mocked(useTelegramAccount).mockReturnValue(mockUseTelegramAccount);
  vi.mocked(useAccounts).mockReturnValue(mockUseAccounts);

  const user = userEvent.setup();
  const renderResult = render(<AccountCard {...props} />);

  return {
    user,
    renderResult,
    mockUseModal,
    mockUseTelegramAccount,
    mockUseAccounts,
    props,
  };
}

describe('AccountCard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('рендерит карточку с именем пользователя', () => {
    renderAccountCard();
    expect(screen.getByText('Evgeniy')).toBeInTheDocument();
    expect(screen.getByTestId('login-btn')).toBeInTheDocument();
    expect(screen.getByTestId('logout-btn')).toBeInTheDocument();
    expect(screen.getByTestId('delete-btn')).toBeInTheDocument();
  });

  it('отображает статус ONLINE', () => {
    renderAccountCard({ props: { serverSideStatus: 'ONLINE' } });
    expect(document.querySelector('.status-online')).toBeInTheDocument();
  });

  it('при ожидании ответа от сервера есть иконка загрузки и кнопки login/logout отключены', () => {
    const mockUseTelegramAccount: Partial<MockUseTelegramAccount> = {
      isLoading: true
    };
    renderAccountCard({
      props: { serverSideStatus: 'OFFLINE' },
      mockUseTelegramAccount,
    });
    expect(screen.getByTestId('loading-icon')).toBeInTheDocument();
    expect(screen.getByTestId('login-btn')).toBeDisabled();
    expect(screen.getByTestId('logout-btn')).toBeDisabled();
  });

  it('показывает кнопку Refresh при критической ошибке', () => {
    const mockUseTelegramAccount: Partial<MockUseTelegramAccount> = {
      isLoading: false,
      error: 'Критическая ошибка сессии',
    };
    renderAccountCard({
      props: { serverSideStatus: 'OFFLINE' },
      mockUseTelegramAccount,
    });
    expect(document.querySelector('.status-offline')).toBeInTheDocument();
    expect(screen.getByTestId('refresh-btn')).toBeInTheDocument();
    expect(screen.getByTestId('logout-btn')).toBeDisabled();
  });

  it('кнопка входа активна при статусе OFFLINE', () => {
    renderAccountCard({ props: { serverSideStatus: 'OFFLINE' } });
    expect(screen.getByTestId('login-btn')).not.toBeDisabled();
    expect(screen.getByTestId('logout-btn')).toBeDisabled();
  });

  it('кнопка выхода активна при статусах ONLINE / LOST CONNECT / TRY RECONNECT', () => {
    const { renderResult } = renderAccountCard({ props: { serverSideStatus: 'ONLINE' } });
    expect(screen.getByTestId('login-btn')).toBeDisabled();
    expect(screen.getByTestId('logout-btn')).not.toBeDisabled();

    renderResult.rerender(<AccountCard {...{ ...defaultProps, serverSideStatus: 'LOST CONNECT' }} />);
    expect(screen.getByTestId('login-btn')).toBeDisabled();
    expect(screen.getByTestId('logout-btn')).not.toBeDisabled();

    renderResult.rerender(<AccountCard {...{ ...defaultProps, serverSideStatus: 'TRY RECONNECT' }} />);
    expect(screen.getByTestId('login-btn')).toBeDisabled();
    expect(screen.getByTestId('logout-btn')).not.toBeDisabled();
  });

  it('при клике на кнопку входа вызывается logIn из хука', async () => {
    const logIn = vi.fn()
    const { user } = renderAccountCard({
      props: { serverSideStatus: 'OFFLINE' },
      mockUseTelegramAccount: { logIn }
    }); 
    await user.click(screen.getByTestId('login-btn'));
    expect(logIn).toHaveBeenCalledWith(mockAccount.apiId);
  });
  it('при клике на кнопку выхода вызывается logout из хука', async () => {
    const logOut = vi.fn()
    const { user } = renderAccountCard({
      props: { serverSideStatus: 'ONLINE' },
      mockUseTelegramAccount: { logOut }
    }); 
    await user.click(screen.getByTestId('logout-btn'));
    expect(logOut).toHaveBeenCalledWith(mockAccount.apiId);
  });

  it('при клике на удалить открывается модалка', async () => {
    const { user, mockUseModal } = renderAccountCard();
    await user.click(screen.getByTestId('delete-btn'));
    expect(mockUseModal.open).toHaveBeenCalled();
  });

  it('при подтверждении удаления вызывается deleteAccount и модалка закрывается', async () => {
    const mockUseM: Partial<MockUseModal> = {
      isOpen: true
    };
    const deleteAccount = vi.fn()
    const { user, mockUseModal } = renderAccountCard({
      mockUseModal: mockUseM,
      mockUseAccounts: { deleteAccount }
    });

    expect(screen.getByTestId('modal-delete')).toBeInTheDocument();
    await user.click(screen.getByTestId('modal-delete-deleteBtn'));
    expect(deleteAccount).toHaveBeenCalledWith(mockAccount.id);
    expect(mockUseModal.close).toHaveBeenCalled();
  });

  it('при клике на Refresh вызывается reauthAccount с аккаунтом', async () => {
    const reauthMock = vi.fn();
    const mockUseTelegramAccount: Partial<MockUseTelegramAccount> = {
      isLoading: false,
      error: 'Критическая ошибка сессии',
    };
    const { user } = renderAccountCard({
      props: {
        serverSideStatus: 'OFFLINE',
        reauthAccount: reauthMock,
      },
      mockUseTelegramAccount,
    });

    await user.click(screen.getByTestId('refresh-btn'));
    expect(reauthMock).toHaveBeenCalledWith(mockAccount);
  });
});