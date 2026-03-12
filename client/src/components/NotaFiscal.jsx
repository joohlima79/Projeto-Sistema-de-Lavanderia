import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { notasAPI } from '../services/api';
import './NotaFiscal.css';

function NotaFiscal() {
  const { id } = useParams();
  const [nota, setNota] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    carregarNota();
  }, [id]);

  const carregarNota = async () => {
    try {
      const response = await notasAPI.buscar(id);
      setNota(response.data);
      setLoading(false);
    } catch (error) {
      setError('Erro ao carregar nota fiscal');
      setLoading(false);
    }
  };

  const formatarChaveAcesso = (chave) => {
    if (!chave) return '';
    return chave.match(/.{1,4}/g)?.join(' ') || chave;
  };

  const formatarData = (data) => {
    if (!data) return '';
    const d = new Date(data);
    return d.toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const calcularImpostos = (valorTotal) => {
    const percentual = 0.3185;
    const valorImpostos = valorTotal * percentual;
    return {
      valor: valorImpostos.toFixed(2),
      percentual: (percentual * 100).toFixed(2)
    };
  };

  if (loading) {
    return <div className="nota-container">Carregando...</div>;
  }

  if (error || !nota) {
    return <div className="nota-container">Erro ao carregar nota fiscal</div>;
  }

  const impostos = calcularImpostos(nota.valor_total);

  return (
    <div className="nota-container">
      <div className="nota-fiscal">
        <div className="nota-header">
          <div className="empresa-info">
            <h2>LAVANDERIA EXEMPLO LTDA - EPP</h2>
            <p><strong>CNPJ:</strong> 12.345.678/0001-90</p>
            <p><strong>Inscrição Estadual:</strong> 123.456.789.012</p>
            <p><strong>Endereço:</strong> Rua Dom Manoel de Medeiros, s/n, Dois Irmãos, RECIFE, PE</p>
          </div>
        </div>

        <div className="nota-tipo">
          <h3>DANFE NFC-e - Documento Auxiliar da Nota Fiscal de Consumidor Eletrônica</h3>
          <p className="aviso-nfce">NFC-e não permite aproveitamento de crédito de ICMS</p>
        </div>

        <div className="nota-itens">
          <table className="tabela-itens">
            <thead>
              <tr>
                <th>Código</th>
                <th>Descrição</th>
                <th>Qtde</th>
                <th>Vl Unit</th>
                <th>Vl Total</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>{nota.servico_id}</td>
                <td>
                  {nota.tipo_servico.toUpperCase()} - {nota.tipo_roupa.toUpperCase()}
                  {nota.peso && ` (${nota.peso} kg)`}
                </td>
                <td>1,00 un</td>
                <td>R$ {parseFloat(nota.valor_total).toFixed(2).replace('.', ',')}</td>
                <td>R$ {parseFloat(nota.valor_total).toFixed(2).replace('.', ',')}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="nota-resumo">
          <div className="resumo-item">
            <span>Qtd. Total de Itens:</span>
            <span>1</span>
          </div>
          <div className="resumo-item">
            <span>Valor Total R$:</span>
            <span>R$ {parseFloat(nota.valor_total).toFixed(2).replace('.', ',')}</span>
          </div>
          <div className="resumo-item">
            <span>Valor Descontos R$:</span>
            <span>R$ 0,00</span>
          </div>
          <div className="resumo-item destaque">
            <span>FORMA DE PAGAMENTO:</span>
            <span>{nota.forma_pagamento || 'Dinheiro'}</span>
          </div>
          <div className="resumo-item destaque">
            <span>VALOR PAGO:</span>
            <span>R$ {parseFloat(nota.valor_total).toFixed(2).replace('.', ',')}</span>
          </div>
        </div>

        <div className="nota-tributos">
          <h4>Informações dos Tributos Totais Incidentes</h4>
          <p className="lei-tributos">(Lei 12.741/2012) R$: {impostos.valor.replace('.', ',')}</p>
          <div className="tributos-resumo">
            <p><strong>Valor Aproximado dos Tributos R$:</strong> {impostos.valor.replace('.', ',')} ({impostos.percentual}%)</p>
            <p><strong>Fonte:</strong> IBPT</p>
            <p className="lei-tributos">(Lei 12.741/2012 Dec 8.264/2014)</p>
          </div>
        </div>

        <div className="nota-dados">
          <div className="dados-item">
            <span><strong>Número:</strong> {nota.numero}</span>
            <span><strong>Série:</strong> {nota.serie}</span>
          </div>
          <div className="dados-item">
            <span><strong>Emissão:</strong> {formatarData(nota.data_emissao)}</span>
          </div>
          <p className="via-consumidor">- Via Consumidor</p>
        </div>

        <div className="nota-chave">
          <p>Consulte pela Chave de Acesso em <a href="https://www.nfce.fazenda.sp.gov.br/NFCeConsultaPublica/Paginas/ConsultaPublica.aspx" target="_blank" rel="noopener noreferrer">https://www.nfce.fazenda.sp.gov.br/NFCeConsultaPublica/Paginas/ConsultaPublica.aspx</a></p>
          <div className="chave-acesso">
            <strong>CHAVE DE ACESSO:</strong>
            <div className="chave-valor">{formatarChaveAcesso(nota.chave_acesso)}</div>
          </div>
        </div>

        <div className="nota-consumidor">
          <p><strong>CONSUMIDOR NÃO IDENTIFICADO</strong></p>
          {nota.cliente_endereco && (
            <p>{nota.cliente_endereco}</p>
          )}
        </div>

        <div className="nota-qrcode">
          <p>Consulte via leitor de QR Code</p>
          <div className="qrcode-container">
            <QRCodeSVG
              value={nota.qr_code || `https://www.nfce.fazenda.sp.gov.br/NFCeConsultaPublica/Paginas/ConsultaPublica.aspx?chaveAcesso=${nota.chave_acesso}`}
              size={200}
              level="H"
              includeMargin={true}
            />
          </div>
        </div>

        <div className="nota-rodape">
          <p><strong>Protocolo de Autorização:</strong> {nota.chave_acesso.substring(0, 15)}</p>
          <p><strong>Data e Hora de Autorização:</strong> {formatarData(nota.data_emissao)}</p>
        </div>

        <div className="nota-acoes">
          <button onClick={() => window.print()} className="btn-imprimir">
            Imprimir Nota Fiscal
          </button>
        </div>
      </div>
    </div>
  );
}

export default NotaFiscal;

