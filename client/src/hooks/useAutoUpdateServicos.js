import { useEffect, useRef } from 'react';
import { servicosAPI } from '../services/api';

export const useAutoUpdateServicos = (onEstadoMudou, isAdmin) => {
  const servicosProcessadosRef = useRef(new Map());
  const onEstadoMudouRef = useRef(onEstadoMudou);

  useEffect(() => {
    onEstadoMudouRef.current = onEstadoMudou;
  }, [onEstadoMudou]);

  useEffect(() => {
    const verificarServicos = async () => {
      try {
        const response = await servicosAPI.listar();
        const servicos = response.data;

        const promessas = servicos.map(async (servico) => {
          if (servico.estado === 'NOTA_EMITIDA') {
            return;
          }

          let dataSolicitacaoStr = servico.data_solicitacao;
          
          if (dataSolicitacaoStr && typeof dataSolicitacaoStr === 'string') {
            if (!dataSolicitacaoStr.includes('T') && !dataSolicitacaoStr.includes('Z')) {
              dataSolicitacaoStr = dataSolicitacaoStr.replace(' ', 'T');
            }
            if (!dataSolicitacaoStr.includes('Z') && !dataSolicitacaoStr.includes('+') && !dataSolicitacaoStr.includes('-', 10)) {
              dataSolicitacaoStr = dataSolicitacaoStr + 'Z';
            }
          }
          
          let dataSolicitacao = new Date(dataSolicitacaoStr);
          
          if (isNaN(dataSolicitacao.getTime())) {
            return;
          }
          
          const agora = new Date();
          let diferencaSegundos = (agora.getTime() - dataSolicitacao.getTime()) / 1000;
          
          if (diferencaSegundos < 0) {
            
            const timestampAgora = Date.now();
            const timestampSolicitacao = dataSolicitacao.getTime();
            const diferencaTimestamp = (timestampAgora - timestampSolicitacao) / 1000;
            
            if (diferencaTimestamp >= 0) {
              diferencaSegundos = diferencaTimestamp;
            } else {
              diferencaSegundos = Math.abs(diferencaSegundos);
            }
          }

          let novoEstado = servico.estado;
          let mudouEstado = false;

          if (servico.estado === 'SOLICITADO') {
            if (diferencaSegundos >= 20) {
              novoEstado = 'EM_ANDAMENTO';
              mudouEstado = true;
            }
          } else if (servico.estado === 'EM_ANDAMENTO') {
            const infoAndamento = servicosProcessadosRef.current.get(`${servico.id}-EM_ANDAMENTO`);
            let dataInicioAndamento;
            
            if (infoAndamento && infoAndamento.dataAndamento) {
              dataInicioAndamento = new Date(infoAndamento.dataAndamento);
            } else {
              const dataAndamentoSalva = localStorage.getItem(`servico_${servico.id}_andamento`);
              if (dataAndamentoSalva) {
                dataInicioAndamento = new Date(dataAndamentoSalva);
                servicosProcessadosRef.current.set(`${servico.id}-EM_ANDAMENTO`, {
                  servicoId: servico.id,
                  estado: 'EM_ANDAMENTO',
                  dataAndamento: dataInicioAndamento
                });
              } else {
                const dataEstimadaAndamento = new Date(dataSolicitacao.getTime() + 20 * 1000);
                dataInicioAndamento = dataEstimadaAndamento;
                servicosProcessadosRef.current.set(`${servico.id}-EM_ANDAMENTO`, {
                  servicoId: servico.id,
                  estado: 'EM_ANDAMENTO',
                  dataAndamento: dataEstimadaAndamento
                });
                localStorage.setItem(`servico_${servico.id}_andamento`, dataEstimadaAndamento.toISOString());
              }
            }
            
            const diferencaAndamento = (agora - dataInicioAndamento) / 1000;
            
            if (diferencaAndamento >= 120) {
              novoEstado = 'CONCLUIDO';
              mudouEstado = true;
            }
          }

          if (mudouEstado && novoEstado !== servico.estado) {
            try {
              await servicosAPI.atualizarEstado(servico.id, novoEstado);
              
              const chaveNotificacao = `${servico.id}-${novoEstado}`;
              const jaNotificado = servicosProcessadosRef.current.has(chaveNotificacao);
              
              if (!jaNotificado) {
                servicosProcessadosRef.current.set(chaveNotificacao, {
                  servicoId: servico.id,
                  estado: novoEstado,
                  notificado: true
                });
                
                if (onEstadoMudouRef.current && typeof onEstadoMudouRef.current === 'function') {
                  try {
                    onEstadoMudouRef.current(servico, novoEstado);
                  } catch (error) {
                  }
                }
              }
              
              if (novoEstado === 'EM_ANDAMENTO') {
                servicosProcessadosRef.current.set(`${servico.id}-EM_ANDAMENTO`, {
                  servicoId: servico.id,
                  estado: 'EM_ANDAMENTO',
                  dataAndamento: agora
                });
                localStorage.setItem(`servico_${servico.id}_andamento`, agora.toISOString());
              } else if (novoEstado === 'CONCLUIDO') {
                localStorage.removeItem(`servico_${servico.id}_andamento`);
              }
              
              window.dispatchEvent(new CustomEvent('servicoAtualizado', { detail: { id: servico.id, novoEstado } }));
            } catch (error) {
            }
          }
        });

        await Promise.all(promessas);
      } catch (error) {
      }
    };

    const interval = setInterval(verificarServicos, 5000);

    verificarServicos();

    return () => clearInterval(interval);
  }, [onEstadoMudou, isAdmin]);
};

