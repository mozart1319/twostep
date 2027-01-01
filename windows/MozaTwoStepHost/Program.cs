using System;
using System.Drawing;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

namespace MozaTwoStepHost
{
    internal static class Program
    {
        [STAThread]
        private static void Main()
        {
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);
            Application.Run(new MainForm());
        }
    }

    internal sealed class MainForm : Form
    {
        private const string StartUrl = "https://mozart1319.github.io/twostep/";
        private readonly WebView2 _webView = new WebView2();

        public MainForm()
        {
            Text = "Moza Two-Step Equations";
            Width = 1100;
            Height = 850;
            MinimumSize = new Size(360, 540);
            _webView.Dock = DockStyle.Fill;
            _webView.CoreWebView2InitializationCompleted += OnInitializationCompleted;
            Controls.Add(_webView);
            Shown += async (sender, args) =>
            {
                try
                {
                    await _webView.EnsureCoreWebView2Async();
                }
                catch (Exception)
                {
                    Text = "Moza Two-Step Equations - WebView2 unavailable";
                }
            };
        }

        private void OnInitializationCompleted(object sender, CoreWebView2InitializationCompletedEventArgs e)
        {
            if (e.IsSuccess)
            {
                _webView.CoreWebView2.Navigate(StartUrl);
            }
            else
            {
                Text = "Moza Two-Step Equations - WebView2 unavailable";
            }
        }
    }
}
