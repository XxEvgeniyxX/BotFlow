import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';

import { Scheme, SchemeProps } from "@/components/Chapters/Management/Tabs/ProcessSchemesTab/Scheme";
import { useChain, useContentDropdownContainer, useCurrentBot, useScheme, useTargetChannels, useModal } from "@/hooks";

import { createMockUseChain, createMockUseContentDropdownContainer, createMockUseCurrentBot, createMockUseModal, createMockUseScheme, createMockUseTargetChannels, MockUseChain, MockUseContentDropdownContainer, MockUseCurrentBot, MockUseModal, MockUseScheme, MockUseTargetChannels } from './mockHooks';


vi.mock('@/hooks', () => ({
    useChain: vi.fn(),
    useContentDropdownContainer: vi.fn(),
    useCurrentBot: vi.fn(),
    useScheme: vi.fn(),
    useTargetChannels: vi.fn(),
    useModal: vi.fn(),
}))
vi.mock("@/components/ui/__index", () => ({
    SettingsButton: ({ onClick }: any) => (
        <button data-testid="btn-settings" onClick={onClick}></button>
    ),
    DeleteButton: ({ onClick }: any) => (
        <button data-testid="btn-delete" onClick={onClick}></button>
    ),
    ExpandButton: ({ onClick, state }: any) => (
        <button data-testid="btn-expand" onClick={onClick}></button>
    ),
    Tooltip: ({ children, text }: any) => (
        <div data-testid="tooltip" title={text || ''}>
            {children}
        </div>
    ),
    Skeleton: () => (
        <div data-testid='skeleton'></div>
    )
}))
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
    ModalScheme: ({ scheme, targetChannel, updateScheme, onClose }: any) => (
        <div data-testid="modal-scheme">
        <h4>Название схемы</h4>
        <input
            data-testid="scheme-name-input"
            defaultValue={scheme.name}
            placeholder="Введите название схемы..."
        />
        <h4>Канал для постов</h4>
        <div data-testid="scheme-channel-select">
            {targetChannel?.title || 'Выберите канал'}
        </div>
        <div data-testid="scheme-channel-info">
            {targetChannel?.title || 'Нет канала'}
        </div>
        <button
            data-testid="scheme-save-btn"
            onClick={() => {
            updateScheme?.({ name: scheme.name }, scheme.id);
            onClose?.();
            }}
        >
            Сохранить
        </button>
        <button
            data-testid="scheme-close-btn"
            onClick={onClose}
        >
            Закрыть
        </button>
        </div>
    ),
    Button: ({ onClick }: any) => (
        <button data-testid='btn-add' onClick={onClick}></button>
    ),
    Chain: ({ chainId, updateSchemeState, targetChannelExist }: any) => (
        <div data-testid='chain'></div> 
    )
})) 


const defaultProps: SchemeProps = {
    schemeId: 234234232
} 


interface RenderSchemeProps {
    props?: Partial<SchemeProps>,
    mockUseChain?: Partial<MockUseChain>,
    mockuseContentDropdownContainer?: Partial<MockUseContentDropdownContainer>,
    mockuseCurrentBot?: Partial<MockUseCurrentBot>,
    mockuseScheme?: Partial<MockUseScheme>,
    mockuseTargetChannels?: Partial<MockUseTargetChannels>,
    mockuseModal?: Partial<MockUseModal>,
}

function renderScheme(options: RenderSchemeProps = {}) {
    const props = { ...defaultProps, ...options.props }
    const mockUseChain = {...createMockUseChain(), ...options.mockUseChain}
    const mockuseContentDropdownContainer = {...createMockUseContentDropdownContainer(), ...options.mockuseContentDropdownContainer }
    const mockuseCurrentBot = {...createMockUseCurrentBot(), ...options.mockuseCurrentBot}
    const mockuseScheme = {...createMockUseScheme(), ...options.mockuseScheme}
    const mockuseTargetChannels = {...createMockUseTargetChannels(), ...options.mockuseTargetChannels}
    const mockuseModal = {...createMockUseModal(), ...options.mockuseModal}

    vi.mocked(useChain).mockReturnValue(mockUseChain)
    vi.mocked(useContentDropdownContainer).mockReturnValue(mockuseContentDropdownContainer)
    vi.mocked(useCurrentBot).mockReturnValue(mockuseCurrentBot)
    vi.mocked(useScheme).mockReturnValue(mockuseScheme)
    vi.mocked(useTargetChannels).mockReturnValue(mockuseTargetChannels)
    vi.mocked(useModal).mockReturnValue(mockuseModal)

    const user = userEvent.setup()
    const renderResult = render(<Scheme {...props}/>)


    return {
        user,
        renderResult,
        mockUseChain,
        mockuseContentDropdownContainer,
        mockuseCurrentBot,
        mockuseModal,
        mockuseScheme,
        mockuseTargetChannels,
        props
    }
}


describe('Scheme', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const mockScheme = {
    id: 6732684737,
    name: 'Test Scheme',
    endChannelName: 'end',
    targetChannelId: 923909234,
    chainsId: [10, 20],
  };

  const mockTargetChannel = {
    id: 923909234,
    username: 'test_channel',
    title: 'Test Channel',
    settings: { enabled: true, delay: 0, maxPosts: 10 },
  };

  it('показывает скелетон загрузки, когда isLoading истина', () => {
    renderScheme({
      mockuseScheme: { isLoading: true, scheme: undefined },
    });

    const skeletons = screen.getAllByTestId('skeleton');
    expect(skeletons).toHaveLength(2);
  });

  it('отображает название схемы и заголовок целевого канала', () => {
    renderScheme({
      mockuseScheme: { scheme: mockScheme },
      mockuseTargetChannels: { targetChannels: [mockTargetChannel] },
    });

    expect(screen.getByText('Test Scheme')).toBeInTheDocument();
    expect(screen.getByText('Test Channel')).toBeInTheDocument();
  });

  it('отображает "канал не указан", когда целевой канал не найден', () => {
    renderScheme({
      mockuseScheme: { scheme: { ...mockScheme, targetChannelId: null } },
      mockuseTargetChannels: { targetChannels: [] },
    });

    expect(screen.getByText('канал не указан')).toBeInTheDocument();
  });

  it('разворачивает контейнер при клике на кнопку разворота', async () => {
    const mockOpen = vi.fn();
    const mockClose = vi.fn();

    const { user } = renderScheme({
      mockuseScheme: { scheme: mockScheme },
      mockuseTargetChannels: { targetChannels: [mockTargetChannel] },
      mockuseContentDropdownContainer: {
        isOpen: false,
        isContentVisible: false,
        openSchemesContainer: mockOpen,
        closeSchemesContainer: mockClose,
      },
    });

    const expandBtn = screen.getByTestId('btn-expand');
    await user.click(expandBtn);

    expect(mockOpen).toHaveBeenCalledTimes(1);
    expect(mockClose).not.toHaveBeenCalled();
  });

  it('сворачивает контейнер при клике на кнопку разворота, когда он открыт', async () => {
    const mockOpen = vi.fn();
    const mockClose = vi.fn();

    const { user } = renderScheme({
      mockuseScheme: { scheme: mockScheme },
      mockuseTargetChannels: { targetChannels: [mockTargetChannel] },
      mockuseContentDropdownContainer: {
        isOpen: true,
        isContentVisible: true,
        openSchemesContainer: mockOpen,
        closeSchemesContainer: mockClose,
      },
    });

    const expandBtn = screen.getByTestId('btn-expand');
    await user.click(expandBtn);

    expect(mockClose).toHaveBeenCalledTimes(1);
    expect(mockOpen).not.toHaveBeenCalled();
  });

  it('рендерит цепочки, когда isContentVisible истина и chainsIds существуют', () => {
    renderScheme({
      mockuseScheme: { scheme: mockScheme },
      mockuseTargetChannels: { targetChannels: [mockTargetChannel] },
      mockuseContentDropdownContainer: {
        isOpen: true,
        isContentVisible: true,
        openSchemesContainer: vi.fn(),
        closeSchemesContainer: vi.fn(),
      },
    });

    const chains = screen.getAllByTestId('chain');
    expect(chains).toHaveLength(mockScheme.chainsId.length);
  });

  it('не рендерит цепочки, когда isContentVisible ложно', () => {
    renderScheme({
      mockuseScheme: { scheme: mockScheme },
      mockuseContentDropdownContainer: {
        isOpen: true,
        isContentVisible: false,
        openSchemesContainer: vi.fn(),
        closeSchemesContainer: vi.fn(),
      },
    });

    const chains = screen.queryAllByTestId('chain');
    expect(chains).toHaveLength(0);
  });

  it('вызывает createChain и обновляет состояние схемы при клике на кнопку добавления цепочки', async () => {
    const mockCreateChain = vi.fn().mockResolvedValue({ id: 999 });
    const mockUpdateSchemeState = vi.fn();

    const { user } = renderScheme({
        props: { schemeId: mockScheme.id },
        mockuseScheme: {
            scheme: mockScheme,
            updateState: mockUpdateSchemeState,
        },
        mockuseTargetChannels: { targetChannels: [mockTargetChannel] },
        mockUseChain: { createChain: mockCreateChain },
        mockuseContentDropdownContainer: {
            isOpen: false,
            isContentVisible: false,
            openSchemesContainer: vi.fn(),
            closeSchemesContainer: vi.fn(),
        },
    });

    const addBtn = screen.getByTestId('btn-add');
    await user.click(addBtn);

    expect(mockCreateChain).toHaveBeenCalledWith(
      { targetChannelId: mockTargetChannel.id },
      mockScheme.id
    );
    await waitFor(() => {
      expect(mockUpdateSchemeState).toHaveBeenCalledWith(expect.any(Function));
      const updater = mockUpdateSchemeState.mock.calls[0][0];
      const newState = updater({ ...mockScheme, chainsId: [1, 2] });
      expect(newState.chainsId).toEqual([1, 2, 999]);
    });
  });

  it('не вызывает createChain, когда isLoading истина', async () => {
    const mockCreateChain = vi.fn();

    const { user } = renderScheme({
      mockuseScheme: {
        isLoading: true,
        scheme: mockScheme,
      },
      mockUseChain: { createChain: mockCreateChain },
    });

    const addBtn = screen.getByTestId('btn-add');
    await user.click(addBtn);
    expect(mockCreateChain).not.toHaveBeenCalled();
  });

  it('открывает модалку удаления и вызывает deleteScheme и updateCurrentBot при подтверждении', async () => {
    const mockDeleteScheme = vi.fn().mockResolvedValue(undefined);
    const mockUpdateCurrentBot = vi.fn();
    const mockCloseModal = vi.fn();

    const { user } = renderScheme({
        props: { schemeId: mockScheme.id },
      mockuseScheme: {
        scheme: mockScheme,
        deleteScheme: mockDeleteScheme,
      },
      mockuseCurrentBot: { updateCurrentBot: mockUpdateCurrentBot },
      mockuseModal: {
        isOpen: true,
        open: vi.fn(),
        close: mockCloseModal,
      },
    });

    const deleteBtnInModal = screen.getByTestId('modal-delete-deleteBtn');
    await user.click(deleteBtnInModal);

    expect(mockDeleteScheme).toHaveBeenCalledWith(mockScheme.id);
    await waitFor(() => {
      expect(mockUpdateCurrentBot).toHaveBeenCalledWith(expect.any(Function));
      const updater = mockUpdateCurrentBot.mock.calls[0][0];
      const bot = { schemesId: [mockScheme.id, 2, 3] };
      const newBot = updater(bot);
      expect(newBot.schemesId).toEqual([2, 3]);
    });
    expect(mockCloseModal).toHaveBeenCalled();
  });

  it('открывает модалку настроек и вызывает updateScheme при сохранении', async () => {
    const mockUpdateScheme = vi.fn().mockResolvedValue(undefined);
    const mockCloseModal = vi.fn();

    const { user } = renderScheme({
        props: { schemeId: mockScheme.id },
      mockuseScheme: {
        scheme: mockScheme,
        updateScheme: mockUpdateScheme,
      },
      mockuseTargetChannels: { targetChannels: [mockTargetChannel] },
      mockuseModal: {
        isOpen: true,
        open: vi.fn(),
        close: mockCloseModal,
      },
    });

    const saveBtn = screen.getByTestId('scheme-save-btn');
    await user.click(saveBtn);

    expect(mockUpdateScheme).toHaveBeenCalledWith(
      { name: mockScheme.name },
      mockScheme.id
    );
    expect(mockCloseModal).toHaveBeenCalled();
  });

  it('закрывает модалку при клике на кнопку закрытия', async () => {
    const mockCloseModal = vi.fn();

    const { user } = renderScheme({
      mockuseScheme: { scheme: mockScheme },
      mockuseModal: {
        isOpen: true,
        open: vi.fn(),
        close: mockCloseModal,
      },
    });

    const closeBtn = screen.getByTestId('modal-delete-closeBtn');
    await user.click(closeBtn);
    expect(mockCloseModal).toHaveBeenCalled();
  });
});